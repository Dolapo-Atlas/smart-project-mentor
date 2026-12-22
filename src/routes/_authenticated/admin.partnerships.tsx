import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { FileText, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  getPartnershipBrochure,
  listPartnershipEnquiries,
  removePartnershipBrochure,
  updatePartnershipEnquiryStatus,
  uploadPartnershipBrochure,
} from "@/lib/partnerships.functions";
import { BROCHURE_DOWNLOAD_PATH, BROCHURE_MAX_BYTES, ENQUIRY_STATUSES, statusLabel, type EnquiryStatus } from "@/lib/partnerships.shared";

export const Route = createFileRoute("/_authenticated/admin/partnerships")({
  ssr: false,
  head: () => ({ meta: [{ title: "Partnerships | Atlas admin" }, { name: "robots", content: "noindex" }] }),
  component: PartnershipsAdmin,
});

function PartnershipsAdmin() {
  const queryClient = useQueryClient();
  const list = useServerFn(listPartnershipEnquiries);
  const setStatus = useServerFn(updatePartnershipEnquiryStatus);
  const [filter, setFilter] = useState<EnquiryStatus | "all">("all");
  const enquiries = useQuery({ queryKey: ["admin-partnerships"], queryFn: () => list(), refetchInterval: 30_000 });
  const change = useMutation({
    mutationFn: setStatus,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-partnerships"] }),
    onError: () => toast.error("The stage could not be changed. Please try again."),
  });

  const rows = enquiries.data?.rows ?? [];
  const shown = filter === "all" ? rows : rows.filter((row) => row.status === filter);
  const countFor = (status: string) => rows.filter((row) => row.status === status).length;
  const filterButton = (value: EnquiryStatus | "all", text: string, count: number) => (
    <button
      key={value}
      type="button"
      onClick={() => setFilter(value)}
      aria-pressed={filter === value}
      className={`rounded-full border px-4 py-2 text-sm transition-colors ${filter === value ? "border-navy bg-navy text-navy-foreground" : "border-border bg-card hover:border-foreground/30"}`}
    >
      {text} <span className="opacity-70">{count}</span>
    </button>
  );

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <Link to="/app" className="text-sm underline">Back to workspace</Link>
      <h1 className="mt-5 font-display text-3xl font-semibold">Partnerships</h1>
      <p className="mt-2 text-muted-foreground">
        Enquiries from the Partner with Atlas page. {enquiries.data?.total ?? "…"} in total, newest first.
      </p>

      <BrochureCard />

      <h2 className="mt-12 font-display text-xl font-semibold">Enquiry pipeline</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {filterButton("all", "All", rows.length)}
        {ENQUIRY_STATUSES.map((status) => filterButton(status.value, status.label, countFor(status.value)))}
      </div>
      {enquiries.data && enquiries.data.total > rows.length && (
        <p className="mt-3 text-sm text-muted-foreground">Showing the newest {rows.length} of {enquiries.data.total} enquiries.</p>
      )}
      {enquiries.isPending && <p className="mt-8" role="status">Loading enquiries…</p>}
      {enquiries.isError && (
        <p className="mt-8" role="alert">Enquiries are available to Atlas administrators only. If you are an administrator, try refreshing.</p>
      )}

      <div className="mt-6 grid gap-4">
        {shown.map((row) => {
          const details = [row.job_title, row.country, row.organisation_type].filter(Boolean).join(" · ");
          const source = [row.utm_source, row.utm_medium, row.utm_campaign, row.utm_content, row.utm_term].filter(Boolean).join(" / ");
          return (
            <article key={row.id} className="rounded-2xl border border-border bg-card p-6">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-start">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold">{row.organisation}</h3>
                  <p className="mt-1 text-sm">
                    {row.full_name} · <a href={`mailto:${row.work_email}`} className="break-all underline">{row.work_email}</a>
                  </p>
                  {details && <p className="mt-1 text-sm text-muted-foreground">{details}</p>}
                </div>
                <div>
                  <label htmlFor={`stage-${row.id}`} className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Stage</label>
                  <Select
                    value={row.status}
                    disabled={change.isPending}
                    onValueChange={(status) => change.mutate({ data: { id: row.id, status: status as EnquiryStatus } })}
                  >
                    <SelectTrigger id={`stage-${row.id}`} className="mt-1.5 h-10 w-full">
                      <SelectValue>{statusLabel(row.status)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {ENQUIRY_STATUSES.map((status) => (
                        <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                <div><dt className="inline text-muted-foreground">Interest: </dt><dd className="inline">{row.partnership_interest || "Not specified"}</dd></div>
                <div><dt className="inline text-muted-foreground">Estimated learners: </dt><dd className="inline">{row.learner_estimate || "Not specified"}</dd></div>
              </dl>
              {row.message && <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed">{row.message}</p>}
              <p className="mt-4 text-xs text-muted-foreground">
                Received {new Date(row.created_at).toLocaleString()} · Source: {source || "Unattributed"}
                {row.referrer ? ` · Came from ${row.referrer}` : ""}
              </p>
            </article>
          );
        })}
        {enquiries.data && shown.length === 0 && (
          <p className="text-muted-foreground">{rows.length === 0 ? "No enquiries yet." : "No enquiries at this stage."}</p>
        )}
      </div>
    </main>
  );
}

function BrochureCard() {
  const queryClient = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const read = useServerFn(getPartnershipBrochure);
  const upload = useServerFn(uploadPartnershipBrochure);
  const remove = useServerFn(removePartnershipBrochure);
  const brochure = useQuery({ queryKey: ["partnership-brochure"], queryFn: () => read() });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["partnership-brochure"] });

  const uploading = useMutation({
    mutationFn: (file: File) => {
      const data = new FormData();
      data.append("file", file);
      return upload({ data });
    },
    onSuccess: (result) => {
      if (result.ok) toast.success("Brochure uploaded. Visitors can now download it.");
      else toast.error(result.error);
      return refresh();
    },
    onError: () => toast.error("The brochure could not be uploaded. Please try again."),
  });
  const removing = useMutation({
    mutationFn: () => remove(),
    onSuccess: () => {
      toast.success("Brochure removed. The download button is now hidden.");
      return refresh();
    },
    onError: () => toast.error("The brochure could not be removed. Please try again."),
  });

  function choose(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.type !== "application/pdf") return void toast.error("Upload a PDF file.");
    if (file.size > BROCHURE_MAX_BYTES) return void toast.error("The brochure must be 15 MB or smaller.");
    uploading.mutate(file);
  }

  const current = brochure.data?.available ? brochure.data : null;
  const busy = uploading.isPending || removing.isPending;
  return (
    <section aria-labelledby="brochure-title" className="mt-8 rounded-2xl border border-border bg-card p-6">
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="min-w-0">
          <h2 id="brochure-title" className="flex items-center gap-2 font-display text-xl font-semibold">
            <FileText className="h-5 w-5 shrink-0" aria-hidden="true" /> Partnership brochure
          </h2>
          {brochure.isPending ? (
            <p className="mt-2 text-sm text-muted-foreground" role="status">Checking for a brochure…</p>
          ) : current ? (
            <p className="mt-2 text-sm text-muted-foreground">
              <span className="break-all text-foreground">{current.fileName}</span> · {(current.sizeBytes / 1024 / 1024).toFixed(1)} MB ·
              uploaded {new Date(current.uploadedAt).toLocaleDateString()}.{" "}
              <a href={BROCHURE_DOWNLOAD_PATH} download className="underline">Download</a>
            </p>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              No brochure yet. The download button stays hidden on the partnerships page until you upload a PDF (15 MB or smaller).
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={input} type="file" accept="application/pdf" className="sr-only" aria-label="Choose brochure PDF" onChange={choose} />
          <Button type="button" disabled={busy} onClick={() => input.current?.click()}>
            {uploading.isPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
            {current ? "Replace PDF" : "Upload PDF"}
          </Button>
          {current && (
            <Button type="button" variant="outline" disabled={busy} onClick={() => removing.mutate()}>Remove</Button>
          )}
        </div>
      </div>
    </section>
  );
}
