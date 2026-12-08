import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock3, CalendarDays, FileText, Mail, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerWalkthrough } from "@/lib/walkthrough.functions";
import { walkthroughSchema } from "@/lib/walkthrough.shared";

export const Route = createFileRoute("/walkthrough")({
  head: () => ({ meta: [
    { title: "Atlas Live Walkthrough | Register for January 2027" },
    { name: "description", content: "Work through a realistic project task, from your first stakeholder email to a Project Charter submission. Register interest in Atlas’s January live walkthrough." },
    { property: "og:title", content: "Atlas Live: From first email to first submission" },
    { property: "og:description", content: "A practical, interactive walkthrough planned for January 2027. Register to receive the confirmed date and joining details." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Walkthrough,
});

function Walkthrough() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => setReady(true), []);
  const save = useServerFn(registerWalkthrough);
  const queryClient = useQueryClient();
  const registration = useMutation({ mutationFn: save, onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["admin-walkthrough"] });
  } });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams(window.location.search);
    const parsed = walkthroughSchema.safeParse({
      name: form.get("name"), email: form.get("email"), role: form.get("role"), question: form.get("question"),
      website: form.get("website"), event_contact_consent: form.get("consent") === "on",
      ...Object.fromEntries(["utm_source", "utm_medium", "utm_campaign"].flatMap((key) => {
        const value = params.get(key); return value ? [[key, value.slice(0, 120)]] : [];
      })),
    });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your details"); return; }
    registration.mutate({ data: parsed.data });
  }

  return <div className="min-h-screen bg-background text-foreground">
    <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
      <Link to="/" className="font-display text-2xl font-bold">Atlas<span className="text-accent-orange">.</span></Link>
      <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" /> Back to Atlas</Link>
    </header>
    <main className="mx-auto max-w-6xl px-6 pb-16 pt-8 md:pt-16">
      <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <section>
          <span className="inline-flex rounded-full border border-border bg-surface-orange px-4 py-2 text-xs font-semibold uppercase tracking-widest">Atlas Live · Interactive walkthrough</span>
          <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">From first email<br />to first submission.</h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">Not another feature tour. Work through a realistic project task with Dolapo Rasaq, and understand the decisions behind the work.</p>
          <div className="mt-7 flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-accent-orange" /> January 2027 · Date to be confirmed</span>
            <span className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-accent-orange" /> Planned: 60 minutes, online</span>
          </div>
          <div className="mt-10 rounded-3xl bg-navy p-7 text-navy-foreground sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-navy-foreground/60">Your first day at the desk</p>
            {[
              { icon: Mail, title: "Read the situation", text: "Open the stakeholder email and Project Initiation Pack. Identify what matters before replying." },
              { icon: FileText, title: "Make the work your own", text: "Draft the purpose, objectives and scope of a Project Charter, with space to ask questions." },
              { icon: Check, title: "See the full feedback loop", text: "Follow a worked example through submission, stakeholder feedback and revision." },
            ].map(({ icon: Icon, title, text }, index) => <div key={title} className="mt-6 grid grid-cols-[32px_minmax(0,1fr)] gap-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-foreground/10"><Icon className="h-4 w-4" /></div>
              <div><h2 className="font-display font-semibold">{index + 1}. {title}</h2><p className="mt-1 text-sm leading-relaxed text-navy-foreground/70">{text}</p></div>
            </div>)}
          </div>
          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">For aspiring and early-career project professionals, career changers and learners who want to connect theory with practical delivery. Bring a laptop if you want to work along.</p>
        </section>
        <section className="self-start rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8" aria-labelledby="registration-title">
          {registration.isSuccess ? <div role="status" className="py-8">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-surface-green text-surface-green-accent"><Check /></div>
            <h2 id="registration-title" className="font-display text-3xl font-semibold">You’re on the list.</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">Your registration has been received. The January date, time and joining details are still to be confirmed. You’ve asked the Atlas team to contact you about this walkthrough.</p>
            <p className="mt-4 text-sm text-muted-foreground">No Atlas account is required to register.</p>
            <Button asChild className="mt-7"><Link to="/">Explore Atlas <ArrowRight className="h-4 w-4" /></Link></Button>
          </div> : <>
            <h2 id="registration-title" className="font-display text-2xl font-semibold">Register your interest</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Get the confirmed date and joining details when they’re ready. This is an interest list, not a confirmed booking.</p>
            <form onSubmit={submit} className="mt-7 space-y-5">
              <div><Label htmlFor="walkthrough-name">Your name</Label><Input id="walkthrough-name" name="name" autoComplete="name" required maxLength={100} className="mt-2 h-12" /></div>
              <div><Label htmlFor="walkthrough-email">Email address</Label><Input id="walkthrough-email" name="email" type="email" autoComplete="email" required maxLength={254} className="mt-2 h-12" /></div>
              <div><Label htmlFor="walkthrough-role">Current role or career goal</Label><Input id="walkthrough-role" name="role" required maxLength={100} placeholder="e.g. Aspiring project manager" className="mt-2 h-12" /></div>
              <div><Label htmlFor="walkthrough-question">What would you like help with? <span className="font-normal text-muted-foreground">(optional)</span></Label><textarea id="walkthrough-question" name="question" maxLength={1000} rows={3} className="mt-2 w-full rounded-md border border-input bg-transparent px-3 py-3 text-sm focus-visible:outline-2 focus-visible:outline-ring" placeholder="Tell us which part of project work feels unclear." /></div>
              <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
              <label className="flex items-start gap-3 text-sm leading-relaxed"><input name="consent" type="checkbox" required className="mt-1 h-5 w-5 shrink-0 accent-accent-orange" /><span>I agree to receive emails about this walkthrough, including its date and joining details. This does not sign me up for general marketing.</span></label>
              <p className="text-xs leading-relaxed text-muted-foreground">Atlas uses your details to organise this event and respond to your question. To withdraw your interest, contact <a href="mailto:hello@atlassim.co" className="underline">hello@atlassim.co</a>. Read our <Link to="/privacy" className="underline">Privacy Policy</Link>.</p>
              {(error || registration.isError) && <p role="alert" className="text-sm text-destructive">{error || "We couldn’t save your registration. Please try again."}</p>}
              <Button type="submit" disabled={!ready || registration.isPending} className="h-12 w-full bg-accent-orange text-accent-orange-foreground hover:bg-accent-orange/90">{registration.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving your place…</> : <>Join the walkthrough list <ArrowRight className="h-4 w-4" /></>}</Button>
            </form>
          </>}
        </section>
      </div>
    </main>
    <footer className="border-t border-border px-6 py-6 text-center text-xs text-muted-foreground">Atlas · Atlassim Technologies Limited · <Link to="/contact" className="underline">Contact</Link></footer>
  </div>;
}