import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  ENQUIRY_STATUS_VALUES,
  brochureProblem,
  isLikelyBot,
  partnershipEnquirySchema,
} from "./partnerships.shared";

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

export const submitPartnershipEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => partnershipEnquirySchema.parse(input))
  .handler(async ({ data }) => {
    // Same response for automated submissions, so they learn nothing.
    if (isLikelyBot(data)) return { ok: true };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { website: _website, elapsed_ms: _elapsed, ...fields } = data;

    // A double-click or retry must not create a second enquiry or second emails.
    const since = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
    const { data: recent } = await supabaseAdmin
      .from("partnership_enquiries")
      .select("id")
      .eq("work_email", fields.work_email)
      .gte("created_at", since)
      .limit(1);
    if (recent && recent.length > 0) return { ok: true };

    const { data: enquiry, error } = await supabaseAdmin
      .from("partnership_enquiries")
      .insert(fields)
      .select("id")
      .single();
    if (error || !enquiry) {
      console.error("Partnership enquiry could not be saved", error?.code);
      throw new Error("We couldn’t send your enquiry. Please try again or email hello@atlassim.co.");
    }

    const { sendTemplateEmail } = await import("./email-templates/send-email");
    try {
      await sendTemplateEmail("partnership-enquiry", "", {
        templateData: fields,
        idempotencyKey: `partnership-enquiry-${enquiry.id}`,
        replyTo: fields.work_email,
      });
    } catch {
      // The saved enquiry stays in the admin pipeline if email fails.
      console.error("Partnership team notification failed; enquiry retained");
    }
    try {
      // Fixed wording only: nothing a visitor typed is sent to the address they gave.
      await sendTemplateEmail("partnership-acknowledgement", fields.work_email, {
        idempotencyKey: `partnership-acknowledgement-${enquiry.id}`,
        replyTo: "hello@atlassim.co",
      });
    } catch {
      console.error("Partnership acknowledgement failed; enquiry retained");
    }
    return { ok: true };
  });

/** Whether a brochure is available. Safe for any visitor. */
export const getPartnershipBrochure = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { publicReadClient } = await import("./partnerships.server");
    const { data } = await publicReadClient()
      .from("partnership_brochure")
      .select("file_name,size_bytes,uploaded_at")
      .maybeSingle();
    return data
      ? { available: true as const, fileName: data.file_name, sizeBytes: data.size_bytes, uploadedAt: data.uploaded_at }
      : { available: false as const };
  } catch {
    return { available: false as const };
  }
});

type AdminContext = { supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null; error: unknown }> }; userId: string };
async function assertAdmin(context: AdminContext) {
  const { data: isAdmin, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error || !isAdmin) throw new Error("Forbidden");
}

export const listPartnershipEnquiries = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error, count } = await context.supabase
      .from("partnership_enquiries")
      .select(
        "id,full_name,work_email,organisation,job_title,country,organisation_type,learner_estimate,partnership_interest,message,status,utm_source,utm_medium,utm_campaign,utm_content,utm_term,referrer,created_at,updated_at",
        { count: "exact" },
      )
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(500);
    if (error) throw new Error("Unable to load enquiries");
    return { rows: data ?? [], total: count ?? 0 };
  });

export const updatePartnershipEnquiryStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().uuid(), status: z.enum(ENQUIRY_STATUS_VALUES) }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { data: updated, error } = await context.supabase
      .from("partnership_enquiries")
      .update({ status: data.status, updated_at: new Date().toISOString() })
      .eq("id", data.id)
      .select("id");
    if (error || !updated || updated.length === 0) throw new Error("Unable to update this enquiry");
    return { ok: true };
  });

export const uploadPartnershipBrochure = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error("Upload a PDF file.");
    const file = input.get("file");
    if (!(file instanceof File)) throw new Error("Upload a PDF file.");
    return { file };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const bytes = new Uint8Array(await data.file.arrayBuffer());
    const problem = brochureProblem({ type: data.file.type, size: bytes.byteLength }, bytes);
    if (problem) return { ok: false as const, error: problem };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { BROCHURE_BUCKET } = await import("./partnerships.server");
    const { data: previous } = await supabaseAdmin.from("partnership_brochure").select("storage_path").maybeSingle();
    const storagePath = `brochure-${Date.now()}.pdf`;
    const { error: uploadError } = await supabaseAdmin.storage
      .from(BROCHURE_BUCKET)
      .upload(storagePath, bytes, { contentType: "application/pdf", upsert: false });
    if (uploadError) return { ok: false as const, error: "The brochure could not be uploaded. Please try again." };

    const { error: saveError } = await supabaseAdmin.from("partnership_brochure").upsert({
      id: true,
      storage_path: storagePath,
      file_name: data.file.name.slice(0, 200) || "brochure.pdf",
      size_bytes: bytes.byteLength,
      uploaded_by: context.userId,
      uploaded_at: new Date().toISOString(),
    });
    if (saveError) {
      await supabaseAdmin.storage.from(BROCHURE_BUCKET).remove([storagePath]);
      return { ok: false as const, error: "The brochure could not be saved. Please try again." };
    }
    if (previous?.storage_path) await supabaseAdmin.storage.from(BROCHURE_BUCKET).remove([previous.storage_path]);
    return { ok: true as const };
  });

export const removePartnershipBrochure = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { BROCHURE_BUCKET } = await import("./partnerships.server");
    const { data: current } = await supabaseAdmin.from("partnership_brochure").select("storage_path").maybeSingle();
    if (!current) return { ok: true };
    const { error } = await supabaseAdmin.from("partnership_brochure").delete().eq("id", true);
    if (error) throw new Error("Unable to remove the brochure");
    await supabaseAdmin.storage.from(BROCHURE_BUCKET).remove([current.storage_path]);
    return { ok: true };
  });
