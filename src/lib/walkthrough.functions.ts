import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { walkthroughSchema, WALKTHROUGH_EVENT } from "./walkthrough.shared";

export const registerWalkthrough = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => walkthroughSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { website: _website, ...fields } = data;
    const { data: registration, error } = await supabaseAdmin
      .from("walkthrough_registrations")
      .insert({ ...fields, event_key: WALKTHROUGH_EVENT })
      .select("id")
      .single();
    // The same response for duplicates avoids revealing registered addresses.
    if (error?.code === "23505") return { ok: true };
    if (error || !registration) throw new Error("We couldn’t save your registration. Please try again.");
    try {
      const { sendTemplateEmail } = await import("./email-templates/send-email");
      await sendTemplateEmail("walkthrough-registration", "", {
        templateData: { name: fields.name, email: fields.email, role: fields.role, question: fields.question },
        idempotencyKey: `walkthrough-registration-${registration.id}`,
      });
    } catch {
      // The saved registration remains available to the owner if email fails.
      console.error("Walkthrough owner notification failed; registration retained");
    }
    return { ok: true };
  });

export const listWalkthroughRegistrations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId, _role: "admin",
    });
    if (roleError || !isAdmin) throw new Error("Forbidden");
    const { data, error, count } = await context.supabase
      .from("walkthrough_registrations")
      .select("id,name,email,role,question,utm_source,utm_medium,utm_campaign,created_at", { count: "exact" })
      .order("created_at", { ascending: false }).limit(500);
    if (error) throw new Error("Unable to load registrations");
    return { rows: data ?? [], total: count ?? 0 };
  });