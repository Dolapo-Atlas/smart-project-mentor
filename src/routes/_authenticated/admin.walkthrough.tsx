import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { listWalkthroughRegistrations } from "@/lib/walkthrough.functions";

export const Route = createFileRoute("/_authenticated/admin/walkthrough")({
  ssr: false,
  head: () => ({ meta: [{ title: "Walkthrough registrations | Atlas admin" }, { name: "robots", content: "noindex" }] }),
  component: Registrations,
});

function Registrations() {
  const list = useServerFn(listWalkthroughRegistrations);
  const query = useQuery({ queryKey: ["admin-walkthrough"], queryFn: () => list(), refetchInterval: 30_000 });
  return <main className="mx-auto max-w-6xl px-6 py-10">
    <Link to="/app" className="text-sm underline">Back to workspace</Link>
    <h1 className="mt-5 font-display text-3xl font-semibold">Walkthrough registrations</h1>
    <p className="mt-2 text-muted-foreground">January 2027 · Date and time to be confirmed. {query.data?.total ?? "…"} registrations. Newest first.</p>
    {query.isPending && <p className="mt-8" role="status">Loading registrations…</p>}
    {query.isError && <p className="mt-8" role="alert">Registrations are available to Atlas administrators only. If you are an administrator, try refreshing.</p>}
    <div className="mt-8 grid gap-4">{query.data?.rows.map((row) => <article key={row.id} className="rounded-2xl border border-border bg-card p-6">
      <h2 className="font-display text-lg font-semibold">{row.name}</h2>
      <p className="mt-1 break-all text-sm">{row.email}</p><p className="mt-1 text-sm text-muted-foreground">{row.role}</p>
      {row.question && <p className="mt-4 whitespace-pre-wrap text-sm">{row.question}</p>}
      <p className="mt-4 text-xs text-muted-foreground">{new Date(row.created_at).toLocaleString()} · Source: {row.utm_source || "Unattributed"} / {row.utm_medium || "—"} / {row.utm_campaign || "—"}</p>
      <p className="mt-2 text-xs text-muted-foreground">Permission: emails about this walkthrough only.</p>
    </article>)}{query.data?.total === 0 && <p>No registrations yet.</p>}</div>
  </main>;
}