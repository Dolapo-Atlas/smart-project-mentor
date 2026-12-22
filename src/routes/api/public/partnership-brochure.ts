import { createFileRoute } from "@tanstack/react-router";

// Public by design: the brochure is marketing material any visitor may download.
export const Route = createFileRoute("/api/public/partnership-brochure")({
  server: {
    handlers: {
      GET: async () => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { BROCHURE_BUCKET } = await import("@/lib/partnerships.server");
        const { data: brochure } = await supabaseAdmin
          .from("partnership_brochure")
          .select("storage_path")
          .maybeSingle();
        if (!brochure) return new Response("Brochure not available", { status: 404 });
        const { data: file, error } = await supabaseAdmin.storage.from(BROCHURE_BUCKET).download(brochure.storage_path);
        if (error || !file) return new Response("Brochure not available", { status: 404 });
        return new Response(await file.arrayBuffer(), {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": 'attachment; filename="Atlas-Institutional-Partnerships-Brochure.pdf"',
            "Cache-Control": "public, max-age=300",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
