import { useState, type ReactNode } from "react";
import { Check, FileText, Flag, Mail, MessagesSquare, Send, ShieldAlert, Users, type LucideIcon } from "lucide-react";
import { PHASE_KEYS, PHASE_LABELS } from "@/lib/phases";

/**
 * A compact recreation of the CRM Implementation simulation, using the
 * scenario's own organisation, people, budget and issues (src/lib/scenarios.ts).
 * It is a preview, not a live screen: learner-entered values are illustrative.
 */

type Step = { title: string; summary: string; icon: LucideIcon; area: string; screen: () => ReactNode };

const chip = "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium";
const card = "rounded-lg border border-border bg-card p-3";
const label = "text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground";

function Field({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className={card}>
      <p className={label}>{name}</p>
      <p className="mt-1 text-xs leading-relaxed text-foreground">{children}</p>
    </div>
  );
}

export const JOURNEY_STEPS: Step[] = [
  {
    title: "Receive a project brief and stakeholder emails",
    summary: "The simulation opens in the inbox, with a welcome email from the project manager and a Project Initiation Pack to read before replying.",
    icon: Mail,
    area: "Inbox",
    screen: () => (
      <div className="space-y-2.5">
        <div className={`${card} border-surface-orange-border bg-surface-orange`}>
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-semibold">Your Project Manager · Northwind Commercial</p>
            <span className={`${chip} bg-accent-orange text-accent-orange-foreground`}>New</span>
          </div>
          <p className="mt-1 text-xs font-medium">Welcome to the Helio CRM programme — first priorities</p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            Marcus Hale, our Chief Revenue Officer and sponsor, wants a single, trusted pipeline in Helio CRM within 12
            weeks and inside £850,000. We’re in Initiation. Before Marcus signs off the first gate I need a Project
            Charter, a Stakeholder Register and an initial RAID Log.
          </p>
          <span className="mt-2.5 inline-flex rounded-md bg-navy px-2.5 py-1.5 text-[11px] font-medium text-navy-foreground">
            Open Project Initiation Pack
          </span>
        </div>
        <div className={card}>
          <p className="text-xs font-medium">Project Initiation Pack</p>
          <p className="mt-1 text-[11px] text-muted-foreground">Background · Scope · Budget · Milestones · Stakeholders · Current issues</p>
        </div>
      </div>
    ),
  },
  {
    title: "Develop a project charter",
    summary: "Learners write the charter themselves: purpose, objectives, scope, constraints and governance, then submit it for sponsor approval.",
    icon: FileText,
    area: "Charter",
    screen: () => (
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field name="Objective">
            Implement Helio CRM as Northwind Commercial’s single customer system within 12 weeks and the approved
            £850,000 budget, with the sales team actively using it after go-live.
          </Field>
        </div>
        <Field name="Budget">£850,000</Field>
        <Field name="Timeline">12 weeks</Field>
        <Field name="Sponsor">Marcus Hale, Chief Revenue Officer</Field>
        <Field name="Governance">Six stage gates</Field>
        <p className="sm:col-span-2 text-[11px] text-muted-foreground">Draft → Submitted → Sponsor review → Approved</p>
      </div>
    ),
  },
  {
    title: "Identify and engage stakeholders",
    summary: "They build a stakeholder register, recording each group’s interest and influence and how it will be engaged.",
    icon: Users,
    area: "Stakeholders",
    screen: () => (
      <div className="space-y-2">
        {[
          ["Marcus Hale", "Chief Revenue Officer · Sponsor"],
          ["Priya Anand", "Finance Lead"],
          ["Sales Operations", "Reviews each build cycle"],
          ["Regional sales managers", "Adoption depends on them"],
          ["Helio CRM consultants", "Implementation partner"],
        ].map(([name, role]) => (
          <div key={name} className={`${card} grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3`}>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">{name}</p>
              <p className="truncate text-[11px] text-muted-foreground">{role}</p>
            </div>
            <span className={`${chip} bg-surface-navy text-surface-navy-accent`}>Interest · Influence</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "Manage risks, issues and dependencies",
    summary: "The RAID log has to be specific to the rollout. Every high risk needs a named owner and a mitigation.",
    icon: ShieldAlert,
    area: "RAID log",
    screen: () => (
      <div className="space-y-2">
        {[
          ["Risk", "Three competing customer lists put migrated data quality at risk.", "bg-surface-orange text-surface-orange-accent"],
          ["Issue", "One regional manager has told his team the CRM is optional.", "bg-surface-lilac text-surface-lilac-accent"],
          ["Dependency", "The finance system and marketing platform must integrate with Helio on day one.", "bg-surface-navy text-surface-navy-accent"],
          ["Assumption", "Helio’s standard data model covers most requirements without custom build.", "bg-surface-green text-surface-green-accent"],
        ].map(([type, text, tone]) => (
          <div key={type} className={`${card} grid grid-cols-[84px_minmax(0,1fr)] items-start gap-3`}>
            <span className={`${chip} ${tone} justify-center`}>{type}</span>
            <p className="text-xs leading-relaxed">{text}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "Respond to competing business priorities",
    summary: "Stakeholders want different things at the same time. Learners decide what to recommend, and explain why.",
    icon: MessagesSquare,
    area: "Stakeholder comms",
    screen: () => (
      <div className="space-y-2.5">
        <div className={card}>
          <p className={label}>The sponsor</p>
          <p className="mt-1 text-xs leading-relaxed">A single, trusted pipeline in Helio CRM within 12 weeks and inside £850,000.</p>
        </div>
        <div className={card}>
          <p className={label}>The implementation partner</p>
          <p className="mt-1 text-xs leading-relaxed">Ready to start discovery workshops, but needs a confirmed scope and named decision-makers first.</p>
        </div>
        <div className={card}>
          <p className={label}>The sales floor</p>
          <p className="mt-1 text-xs leading-relaxed">A “quick extra” from a sales manager is still a change, and goes through change control.</p>
        </div>
        <div className="rounded-lg border border-dashed border-accent-orange bg-surface-orange p-3">
          <p className="text-xs font-medium">Your recommendation</p>
          <p className="mt-1 text-[11px] text-muted-foreground">The learner writes this, in their own words.</p>
        </div>
      </div>
    ),
  },
  {
    title: "Submit deliverables and respond to feedback",
    summary: "Each document is submitted for review. Feedback comes back against its purpose, and learners revise and resubmit as a new version.",
    icon: Send,
    area: "Deliverables",
    screen: () => (
      <ol className="space-y-2">
        {[
          ["Project Charter · Version 1", "Submitted for sponsor review"],
          ["Review feedback", "Specific points to strengthen before approval"],
          ["Project Charter · Version 2", "Revised and resubmitted"],
          ["Sponsor decision", "Recorded against the Initiation Gate"],
        ].map(([title, detail], index) => (
          <li key={title} className={`${card} grid grid-cols-[24px_minmax(0,1fr)] items-start gap-3`}>
            <span className="grid h-6 w-6 place-items-center rounded-full bg-navy text-[10px] font-semibold text-navy-foreground">{index + 1}</span>
            <div>
              <p className="text-xs font-semibold">{title}</p>
              <p className="text-[11px] text-muted-foreground">{detail}</p>
            </div>
          </li>
        ))}
      </ol>
    ),
  },
  {
    title: "Progress through project lifecycle stages",
    summary: "The project moves through six phases. Each one closes with a governance gate that the learner’s work has to pass.",
    icon: Flag,
    area: "Phases and gates",
    screen: () => (
      <ol className="grid gap-2 sm:grid-cols-2">
        {PHASE_KEYS.map((key, index) => (
          <li key={key} className={`${card} grid grid-cols-[24px_minmax(0,1fr)] items-center gap-3`}>
            <span className={`grid h-6 w-6 place-items-center rounded-full text-[10px] font-semibold ${index === 0 ? "bg-accent-orange text-accent-orange-foreground" : "bg-muted text-muted-foreground"}`}>
              {index === 0 ? <Check className="h-3 w-3" aria-hidden="true" /> : index + 1}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">{PHASE_LABELS[key]}</p>
              <p className="text-[11px] text-muted-foreground">Closes with a governance gate</p>
            </div>
          </li>
        ))}
      </ol>
    ),
  },
];

const SIDEBAR = ["Inbox", "Charter", "Stakeholders", "RAID log", "Stakeholder comms", "Deliverables", "Phases and gates"];

/** A desktop window showing one moment of the CRM Implementation simulation. */
export function SimWindow({ step = 0, className = "" }: { step?: number; className?: string }) {
  const current = JOURNEY_STEPS[step] ?? JOURNEY_STEPS[0];
  if (!current) return null;
  return (
    <div className={`overflow-hidden rounded-2xl border border-border bg-background text-foreground shadow-soft-lift ${className}`}>
      <div className="flex items-center gap-2 border-b border-border bg-muted px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
        </span>
        <span className="mx-auto truncate rounded-md bg-background px-3 py-1 text-[11px] text-muted-foreground">atlassim.co</span>
      </div>
      <div className="grid sm:grid-cols-[150px_minmax(0,1fr)]">
        <div className="hidden bg-navy p-3 text-navy-foreground sm:block">
          <p className="font-display text-sm font-semibold">Atlas</p>
          <p className="mt-2 text-[9px] font-medium uppercase leading-snug tracking-[0.14em] text-navy-foreground/60">CRM Implementation</p>
          <ul className="mt-3 space-y-0.5">
            {SIDEBAR.map((item) => (
              <li key={item} className={`rounded-md px-2 py-1 text-[11px] ${item === current.area ? "bg-navy-foreground/15 font-medium" : "text-navy-foreground/65"}`}>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-h-[300px] p-4 sm:min-h-[340px]">
          <p className={label}>Northwind Commercial · Helio CRM programme</p>
          <p className="mb-3 mt-1 font-display text-base font-semibold">{current.area}</p>
          {current.screen()}
        </div>
      </div>
    </div>
  );
}

/** Lets a visitor step through what a learner does, one stage at a time. */
export function SimulationJourney() {
  const [active, setActive] = useState(0);
  const current = JOURNEY_STEPS[active] ?? JOURNEY_STEPS[0];
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
      <ol className="space-y-2">
        {JOURNEY_STEPS.map((step, index) => {
          const selected = index === active;
          return (
            <li key={step.title}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-pressed={selected}
                className={`grid w-full grid-cols-[36px_minmax(0,1fr)] items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${selected ? "border-navy bg-navy text-navy-foreground" : "border-border bg-card hover:border-foreground/30"}`}
              >
                <span className={`grid h-9 w-9 place-items-center rounded-full ${selected ? "bg-accent-orange text-accent-orange-foreground" : "bg-muted text-muted-foreground"}`}>
                  <step.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-display text-[15px] font-medium leading-snug">{step.title}</span>
              </button>
              {selected && (
                <div className="mb-4 mt-3 lg:hidden">
                  <SimWindow step={index} />
                  <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{step.summary}</p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <div className="hidden lg:sticky lg:top-8 lg:block lg:self-start">
        <SimWindow step={active} />
        <p aria-live="polite" className="mt-5 text-[15px] leading-relaxed text-muted-foreground">{current?.summary}</p>
      </div>
      <p className="text-xs text-muted-foreground/80 lg:col-start-2">
        A preview of the CRM Implementation simulation, using its real scenario. The learner’s own answers are not shown.
      </p>
    </div>
  );
}
