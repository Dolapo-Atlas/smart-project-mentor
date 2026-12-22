import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight, Award, BookOpenCheck, Building2, ClipboardCheck, Download, FileText, Globe, GraduationCap, Handshake,
  Mail, MessagesSquare, Rocket, Scale, Target, Users, type LucideIcon,
} from "lucide-react";
import { AtlasMark } from "@/components/landing/atlas-chrome";
import { COMPANY_LINE } from "@/components/landing/legal-page";
import { LearnerTestimonial } from "@/components/landing/learner-testimonials";
import { EnquiryForm } from "@/components/partnerships/enquiry-form";
import { SimWindow, SimulationJourney } from "@/components/partnerships/sim-preview";
import { getPartnershipBrochure } from "@/lib/partnerships.functions";
import { BROCHURE_DOWNLOAD_PATH } from "@/lib/partnerships.shared";

const TITLE = "Institutional Partnerships | Atlas Project Management Simulation";
const DESCRIPTION =
  "Partner with Atlas to bring AI-powered project management simulations to universities, training providers, employers and professional development organisations worldwide.";

export const Route = createFileRoute("/partnerships")({
  loader: () => getPartnershipBrochure(),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://atlassim.co/partnerships" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://atlassim.co/partnerships" }],
  }),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-display text-2xl font-semibold">This page didn’t load</h1>
      <p className="mt-3 text-muted-foreground">{error instanceof Error ? "Please refresh, or email hello@atlassim.co." : "Please refresh."}</p>
    </main>
  ),
  notFoundComponent: () => (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-display text-2xl font-semibold">Page not found</h1>
      <Link to="/" className="mt-4 inline-block underline">Back to Atlas</Link>
    </main>
  ),
  component: Partnerships,
});

const eyebrow = "text-xs font-medium uppercase tracking-[0.22em] text-accent-orange";
const heading = "mt-4 font-display text-[clamp(1.85rem,3.6vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.02em]";
const shell = "mx-auto max-w-7xl px-5 sm:px-6 lg:px-10";
const primaryCta =
  "group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent-orange px-6 text-sm font-medium text-accent-orange-foreground transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-orange";

const COMPLEMENTS: Array<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: Building2, title: "Realistic workplace simulations", text: "A fictional organisation with a sponsor, a budget, a deadline and a project that is already under way." },
  { icon: MessagesSquare, title: "AI-powered stakeholder interactions", text: "Stakeholders reply in character, with their own priorities, pressures and points of view." },
  { icon: FileText, title: "Practical project documentation", text: "Learners write the charter, stakeholder register, RAID log, plans and reports themselves." },
  { icon: Scale, title: "Decision-making under pressure", text: "Competing demands arrive together, and each recommendation has to be explained." },
  { icon: ClipboardCheck, title: "Governance reviews and feedback", text: "Work is reviewed at each stage gate, with feedback to act on before the project moves forward." },
  { icon: Award, title: "Evidence of completed simulation work", text: "Learners leave with the documents they produced and a verifiable record of completing the simulation." },
];

const PARTNERS: Array<{ icon: LucideIcon; name: string; value: string; benefits: string[]; tone: string }> = [
  {
    icon: GraduationCap, name: "Universities & Business Schools", tone: "bg-surface-navy border-surface-navy-border text-surface-navy-accent",
    value: "Embed practical project delivery into academic programmes.",
    benefits: ["Applied work alongside project management modules", "A shared project for a whole cohort to discuss", "Learner documents that can support coursework and reflection"],
  },
  {
    icon: BookOpenCheck, name: "Training Providers", tone: "bg-surface-orange border-surface-orange-border text-surface-orange-accent",
    value: "Complement certification training with applied learning.",
    benefits: ["Practice between or after taught sessions", "Frameworks applied to a realistic project", "Self-paced, so it fits around existing courses"],
  },
  {
    icon: Award, name: "Professional & Certification Bodies", tone: "bg-surface-lilac border-surface-lilac-border text-surface-lilac-accent",
    value: "Support continuing professional development and competency development.",
    benefits: ["Practical activity for members building experience", "Work that can be discussed against your own frameworks", "A conversation about how simulation fits your standards"],
  },
  {
    icon: Rocket, name: "Apprenticeship & Employability Organisations", tone: "bg-surface-green border-surface-green-border text-surface-green-accent",
    value: "Help learners develop workplace confidence and practical skills.",
    benefits: ["A first experience of stakeholder emails and deadlines", "Real documents to talk through at interview", "A safe place to make early mistakes"],
  },
  {
    icon: Users, name: "Employers & L&D Teams", tone: "bg-surface-cream border-surface-cream-border text-surface-cream-accent",
    value: "Support onboarding, upskilling and project delivery capability.",
    benefits: ["Practice for people moving into project roles", "A common language for delivery across teams", "Scenarios in CRM, digital care records and office relocation"],
  },
];

const MODELS = [
  { title: "Cohort Simulation Pilots", text: "Introduce Atlas to a selected group of learners." },
  { title: "Curriculum Integration", text: "Explore embedding simulations into existing programmes." },
  { title: "Institutional Licensing", text: "Discuss access arrangements for larger learner groups." },
  { title: "Corporate Learning and Development", text: "Explore practical development opportunities for employees." },
];

const HOW: Array<{ icon: LucideIcon; text: string }> = [
  { icon: Handshake, text: "Arrange an introductory conversation." },
  { icon: Target, text: "Discuss your learning objectives." },
  { icon: FileText, text: "Agree on a suitable pilot or partnership model." },
  { icon: ClipboardCheck, text: "Deliver and evaluate the learning experience." },
];

function Partnerships() {
  const brochure = Route.useLoaderData();
  const [interest, setInterest] = useState("");

  const brochureLink = (className: string) =>
    brochure.available ? (
      <a href={BROCHURE_DOWNLOAD_PATH} download className={className}>
        <Download className="h-4 w-4" aria-hidden="true" /> Download Partnership Brochure
      </a>
    ) : null;

  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      <div className="bg-navy text-navy-foreground">
        <header className={`${shell} flex h-16 items-center justify-between gap-3`}>
          <Link to="/" className="flex min-w-0 items-center gap-2 font-display text-xl font-semibold tracking-tight sm:text-2xl">
            <AtlasMark className="h-9 w-9 shrink-0" />
            <span className="truncate">Atlas</span>
          </Link>
          <nav aria-label="Partnerships" className="hidden items-center gap-1 text-sm text-navy-foreground/70 md:flex">
            <a href="#partners" className="rounded-full px-4 py-2 transition-colors hover:text-navy-foreground">Who we partner with</a>
            <a href="#simulation" className="rounded-full px-4 py-2 transition-colors hover:text-navy-foreground">Inside the simulation</a>
            <a href="#how-it-works" className="rounded-full px-4 py-2 transition-colors hover:text-navy-foreground">How it works</a>
          </nav>
          <a href="#enquiry" className="shrink-0 whitespace-nowrap rounded-full border border-navy-foreground/25 px-4 py-2 text-sm font-medium transition-colors hover:bg-navy-foreground/10">
            Get in touch
          </a>
        </header>

        <section className={`${shell} grid gap-12 pb-16 pt-10 sm:pb-20 sm:pt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:pb-24`}>
          <div>
            <p className={eyebrow}>Institutional partnerships · Worldwide</p>
            <h1 className="mt-5 font-display text-[clamp(2.35rem,4.4vw,3.25rem)] font-medium leading-[1.04] tracking-[-0.03em]">
              Partner with Atlas.
              <br />
              Build project-ready talent.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-navy-foreground/75 sm:text-lg">
              Give your learners a practical environment to apply project management knowledge, navigate stakeholder
              expectations and experience the realities of project delivery before entering the workplace.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#enquiry" onClick={() => setInterest("Request a demo")} className={primaryCta}>
                Request a Demo
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
              {brochureLink("inline-flex h-12 items-center justify-center gap-2 rounded-full border border-navy-foreground/30 px-6 text-sm font-medium transition-colors hover:bg-navy-foreground/10")}
            </div>
          </div>
          <SimWindow step={0} />
        </section>
      </div>

      <main>
        <section aria-labelledby="gap-title" className={`${shell} py-16 sm:py-24`}>
          <div className="max-w-3xl">
            <p className={eyebrow}>The experience gap</p>
            <h2 id="gap-title" className={heading}>Where theory meets project delivery.</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Learners can pass a module or a certification and still not know what to do when a sponsor wants one
              thing, a technical lead wants another and the deadline has not moved. Institutions teach the frameworks
              well. The harder part is giving every learner somewhere to use them. Atlas sits alongside your existing
              programme and provides that practice.
            </p>
          </div>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {COMPLEMENTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-surface-orange text-surface-orange-accent">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="partners" aria-labelledby="partners-title" className="scroll-mt-8 border-y border-border/60 bg-card/40 py-16 sm:py-24">
          <div className={shell}>
            <div className="max-w-2xl">
              <p className={eyebrow}>Who we partner with</p>
              <h2 id="partners-title" className={heading}>Built to sit alongside the learning you already deliver.</h2>
            </div>
            <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
              {PARTNERS.map(({ icon: Icon, name, value, benefits, tone }, index) => (
                <li key={name} className={`rounded-3xl border p-7 ${tone} ${index < 3 ? "lg:col-span-2" : "lg:col-span-3"}`}>
                  <Icon className="h-7 w-7" aria-hidden="true" />
                  <h3 className="mt-5 font-display text-xl font-semibold text-foreground">{name}</h3>
                  <p className="mt-2 text-[15px] font-medium leading-relaxed text-foreground">{value}</p>
                  <ul className="mt-5 space-y-2.5 text-sm leading-relaxed text-foreground/75">
                    {benefits.map((benefit) => (
                      <li key={benefit} className="grid grid-cols-[6px_minmax(0,1fr)] gap-3">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-3xl text-xs leading-relaxed text-muted-foreground">
              Atlas is an independent simulation platform. It is not currently accredited or endorsed by any
              professional or certification body, and completing a simulation is learning practice rather than
              employment experience.
            </p>
          </div>
        </section>

        <section id="simulation" aria-labelledby="simulation-title" className={`${shell} scroll-mt-8 py-16 sm:py-24`}>
          <div className="max-w-2xl">
            <p className={eyebrow}>Inside the simulation</p>
            <h2 id="simulation-title" className={heading}>What will your learners actually do?</h2>
            <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Follow one learner through the CRM Implementation simulation, where Northwind Commercial is replacing
              spreadsheets and an old contact database with a single CRM. Select a stage to see it.
            </p>
          </div>
          <div className="mt-12">
            <SimulationJourney />
          </div>
        </section>

        <section aria-labelledby="models-title" className="bg-navy py-16 text-navy-foreground sm:py-24">
          <div className={shell}>
            <div className="max-w-2xl">
              <p className={eyebrow}>Partnership opportunities</p>
              <h2 id="models-title" className={heading}>Four ways we could work together.</h2>
            </div>
            <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {MODELS.map(({ title, text }, index) => (
                <li key={title} className="rounded-2xl border border-navy-foreground/15 bg-navy-foreground/5 p-6">
                  <p className="font-display text-sm font-semibold text-accent-orange">0{index + 1}</p>
                  <h3 className="mt-4 font-display text-xl font-semibold leading-snug">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-navy-foreground/70">{text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-col gap-5 border-t border-navy-foreground/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xl text-[15px] leading-relaxed text-navy-foreground/75">
                Every institution is different, so we don’t publish a price list. Tell us about your learners and we’ll
                discuss what would suit your requirements.
              </p>
              <a href="#enquiry" className={`${primaryCta} shrink-0`}>
                Discuss your requirements
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <div className="border-t border-navy-foreground/15">
          <LearnerTestimonial />
        </div>

        <section id="how-it-works" aria-labelledby="how-title" className={`${shell} scroll-mt-8 py-16 sm:py-24`}>
          <div className="max-w-2xl">
            <p className={eyebrow}>How it works</p>
            <h2 id="how-title" className={heading}>From first conversation to delivery.</h2>
          </div>
          <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW.map(({ icon: Icon, text }, index) => (
              <li key={text} className="relative rounded-2xl border border-border bg-card p-6 shadow-soft">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-navy text-navy-foreground">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-3xl font-semibold text-muted-foreground/40">{index + 1}</span>
                </div>
                <p className="mt-6 font-display text-lg font-medium leading-snug">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="enquiry" aria-labelledby="enquiry-title" className="scroll-mt-4 border-t border-border/60 bg-card/40 py-16 sm:py-24">
          <div className={`${shell} grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16`}>
            <div>
              <p className={eyebrow}>Partnership enquiry</p>
              <h2 id="enquiry-title" className={heading}>Let’s explore a partnership.</h2>
              <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
                Whether you’re exploring a small cohort pilot or wider institutional adoption, we’d love to understand
                your objectives and discuss how Atlas could support your learners.
              </p>
              <div className="mt-8 space-y-4 rounded-2xl bg-navy p-6 text-navy-foreground">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-navy-foreground/60">Prefer to write to us directly?</p>
                <a href="mailto:hello@atlassim.co" className="flex items-center gap-3 font-display text-lg font-medium underline-offset-4 hover:underline">
                  <Mail className="h-5 w-5 shrink-0 text-accent-orange" aria-hidden="true" /> hello@atlassim.co
                </a>
                <p className="flex items-center gap-3 text-[15px] text-navy-foreground/80">
                  <Globe className="h-5 w-5 shrink-0 text-accent-orange" aria-hidden="true" /> Open to partnerships worldwide
                </p>
              </div>
              {brochureLink("mt-6 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4")}
            </div>
            <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
              <EnquiryForm interest={interest} onInterestChange={setInterest} />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60">
        <div className={`${shell} space-y-4 py-8 text-xs text-muted-foreground`}>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <Link to="/" className="hover:text-foreground">Atlas home</Link>
            <Link to="/partnerships" className="hover:text-foreground">Institutional Partnerships</Link>
            <Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-foreground">Terms of Use</Link>
            <Link to="/contact" className="hover:text-foreground">Contact</Link>
          </nav>
          <p>The companies and projects in Atlas simulations are fictional; the work is real practice.</p>
          <p>{COMPANY_LINE}</p>
        </div>
      </footer>
    </div>
  );
}
