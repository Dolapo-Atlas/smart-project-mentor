import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireProgrammeAccess } from "@/lib/programme-access.middleware";
import { applyCompetencyStatus } from "./learning.functions";
import { z } from "zod";
import { generateObject, generateText } from "ai";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";
import type { Json } from "@/integrations/supabase/types";
import { loadRoster, rosterByRole, rosterByName, DEFAULT_ROSTER, type RosterMember } from "./roster";
import { encodeSubmission, evaluateStatusReport } from "./templates";
import { markSubmittedArtifactTasks } from "./task-sync.server";
import { projectFactsPrompt, factsFor } from "./project-facts";
import { scenarioFor } from "@/lib/scenarios";
import {
  PHASE_KEYS,

  PHASE_LABELS,
  GATE_LABELS,
  nextPhase,
  normalisePhase,
  PHASE_START_DAY,
  weekOfDay,
  type PhaseKey,
} from "@/lib/phases";

const MODEL = "google/gemini-3-flash-preview";
function getModel() {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("Missing LOVABLE_API_KEY");
  return createLovableAiGatewayProvider(key)(MODEL);
}

/**
 * Pull the active project context for the current user so AI prompts can be
 * grounded in the right project (CRM, Website, EV Charging, etc.) instead of
 * defaulting to "Digital Care Records Rollout".
 */
export async function getProjectCtx(supabase: any, userId: string) {
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_project_instance_id")
    .eq("id", userId)
    .maybeSingle();
  const instanceId = profile?.current_project_instance_id as string | undefined;
  if (!instanceId) {
    const factsBlock = projectFactsPrompt();
    return {
      name: "the programme",
      description: "",
      category: "",
      skills: [] as string[],
      slug: "",
      facts: factsFor(null),
      factsBlock,
      domainGuard: `AUTHORITATIVE PROJECT FACTS (the only figures that exist — quote them exactly):\n${factsBlock}`,
    };
  }
  const { data: inst } = await supabase
    .from("project_instances")
    .select("display_name, project_templates(slug, title, description, category, key_skills)")
    .eq("id", instanceId)
    .maybeSingle();
  const tpl: any = (inst as any)?.project_templates ?? {};
  const name = (inst as any)?.display_name || tpl.title || "the programme";
  const description: string = tpl.description ?? "";
  const category: string = tpl.category ?? "";
  const slug: string = tpl.slug ?? "";
  const skills: string[] = Array.isArray(tpl.key_skills) ? tpl.key_skills : [];
  const blob = `${name} ${category} ${description}`.toLowerCase();
  const isHealth = /care|health|clinical|patient|nhs/.test(blob);
  const isCrm = /crm|salesforce|helio|pipeline|sales ops|revenue/.test(blob);
  const isEcom = /ecommerce|e-commerce|shopify|retail|storefront/.test(blob);
  const isEv = /ev|charger|charging|energy|grid/.test(blob);
  let jargon = "";
  if (isCrm) {
    jargon = `Use CRM/sales-ops jargon: pipeline, opportunities, leads, accounts, contacts, deal stages, forecast accuracy, adoption, data quality, dedupe, migration cutover, integrations (ERP/marketing automation), sandbox, UAT, rep enablement, CRO, revenue operations, MQL/SQL, territories, quota, playbooks, dashboards, permission sets. Vendor = Helio CRM.`;
  } else if (isEcom) {
    jargon = `Use e-commerce jargon: conversion rate, checkout funnel, PIM, PDP, cart abandonment, SKUs, payment gateway, fulfilment, returns, storefront theme, Core Web Vitals, A/B tests, cohort LTV.`;
  } else if (isEv) {
    jargon = `Use EV/energy jargon: DC fast charging, OCPP, grid connection, load balancing, kW/kWh, back-office / CPO platform, site commissioning, DNO approvals, uptime SLAs.`;
  }
  // A scenario pack, where one exists, overrides the keyword heuristics and
  // also carries a tone guide so each simulation sounds like a different place.
  const scenario = scenarioFor(slug);
  if (scenario) {
    jargon = `${scenario.jargon}\n\nTONE: ${scenario.toneGuide}`;
  }
  const domainGuardText = isHealth
    ? ""
    : `IMPORTANT: This is the "${name}" project. Do NOT reference healthcare, care homes, patients, clinical governance, "Digital Care Records", CareSoft, Oakwood, or NHS. Speak only in language relevant to ${name}. ${jargon}`.trim();

  // Live money so a stakeholder can quote real spend, never an invented figure.
  const { data: budgetLines } = await supabase
    .from("budget_lines")
    .select("amount,kind")
    .eq("user_id", userId)
    // Scope to the active project: without this, spend from a learner's other
    // simulations bleeds in and stakeholders quote impossible numbers.
    .eq("project_instance_id", instanceId);
  const spent = (budgetLines ?? [])
    .filter((l: any) => l.kind === "actual" || l.kind === "invoice")
    .reduce((s: number, l: any) => s + Number(l.amount), 0);
  const forecast = (budgetLines ?? [])
    .filter((l: any) => l.kind === "forecast")
    .reduce((s: number, l: any) => s + Number(l.amount), 0);
  const factsBlock = projectFactsPrompt({ slug, spent, forecast });

  // Facts ride along inside domainGuard so every prompt that already
  // interpolates it inherits the authoritative figures.
  const domainGuard = [
    domainGuardText,
    `AUTHORITATIVE PROJECT FACTS (the only figures that exist — quote them exactly):\n${factsBlock}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    name,
    description,
    category,
    slug,
    skills,
    domainGuard,
    jargon,
    isHealth,
    facts: factsFor(slug),
    factsBlock,
  };
}

/* ============= ROSTER HELPERS ============= */

/**
 * Persona prose per role. The roster supplies the person's name and title;
 * we layer the *behavioural* persona on top so the AI knows how each archetype
 * is supposed to behave in a meeting, regardless of which name the template
 * happens to use.
 */
const PERSONA_BY_ROLE: Record<string, string> = {
  pm:         "Senior PM. Direct, pragmatic, slightly impatient with vague status. Pushes for owners and dates.",
  sponsor:    "Outcome-focused executive. Uses board language. Pushes back on cost and timeline. Will name names.",
  finance:    "Spreadsheet-led, sceptical of vendor claims. Wants forecast vs actuals, not narrative.",
  tech:       "Engineer. Surfaces integration risk and dependency chains. Resists optimistic dates.",
  vendor:     "Polished commercial lead. Defends vendor pricing and scope. Will offer a workaround before owning a delay.",
  operations: "Operational lead. Speaks plainly. Protective of staff. Raises readiness and run-state concerns.",
  admin:      "Domain administrator. Notices process and compliance gaps the room is glossing over.",
  clinical:   "Safety-first specialist. Will halt go-lives over governance gaps.",
  care_home:  "Site manager. Protective of staff. Speaks plainly. Raises readiness and training concerns.",
};

function personaFor(role: string): string {
  return PERSONA_BY_ROLE[role] ?? `${role} specialist. Speaks from their domain expertise and pushes back when something doesn't add up.`;
}

function memberToAttendee(m: RosterMember): Attendee {
  return {
    role_key: m.role,
    name: m.name,
    role: m.title,
    persona: personaFor(m.role),
  };
}

/** Which roles should be in the room for each meeting kind. */
const KIND_ROLES: Record<string, string[]> = {
  standup:  ["pm", "tech", "operations", "clinical"],
  steering: ["sponsor", "pm", "finance", "clinical", "operations"],
  vendor:   ["vendor", "tech", "pm"],
  retro:    ["pm", "tech", "operations", "care_home"],
};

function attendeesForKind(roster: RosterMember[], kind: string): Attendee[] {
  const wanted = KIND_ROLES[kind] ?? ["pm", "sponsor"];
  const byRole = rosterByRole(roster);
  const seen = new Set<string>();
  const out: Attendee[] = [];
  for (const role of wanted) {
    const m = byRole[role];
    if (m && !seen.has(m.role)) {
      out.push(memberToAttendee(m));
      seen.add(m.role);
    }
  }
  // If kind asks for roles the project doesn't have (e.g. CRM has no
  // `clinical`), fall back to the PM + sponsor so the meeting still opens.
  if (out.length === 0 && roster[0]) out.push(memberToAttendee(roster[0]));
  return out;
}

const Rag = z.enum(["green", "amber", "red"]);

function mondayOf(d: Date): string {
  const date = new Date(d);
  const day = date.getDay();
  const diff = (day === 0 ? -6 : 1 - day);
  date.setDate(date.getDate() + diff);
  return date.toISOString().slice(0, 10);
}

/* ============= STATUS REPORTS ============= */

export const listStatusReports = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("status_reports")
      .select("*")
      .eq("user_id", context.userId)
      .order("sim_week", { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

export const upsertStatusReport = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) =>
    z.object({
      week_start: z.string().optional(),
      sim_week: z.number().int().positive().optional(),
      rag_summary: Rag,
      achievements: z.string().optional(),
      next_week: z.string().optional(),
      risks_blockers: z.string().optional(),
      decisions_needed: z.string().optional(),
      budget_note: z.string().optional(),
      evidence_refs: z
        .array(z.object({ kind: z.string(), id: z.string(), label: z.string().optional() }))
        .optional(),
      submit: z.boolean().optional(),
      linked_task_id: z.string().uuid().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    // Reports are keyed to the SIMULATION week, never the learner's real
    // calendar week: several simulation weeks can pass on one real day, and
    // each of them must be able to carry its own report.
    const instanceId = await activeInstanceId(context.supabase, context.userId);
    let clockQuery = context.supabase
      .from("simulation_state")
      .select("current_week,current_day")
      .eq("user_id", context.userId);
    if (instanceId) clockQuery = clockQuery.eq("project_instance_id", instanceId);
    const { data: clock } = await clockQuery.maybeSingle();
    const sim_week = Math.max(
      1,
      data.sim_week ?? clock?.current_week ?? (clock?.current_day ? Math.ceil(clock.current_day / 7) : 1),
    );
    // week_start stays as a human-readable label for the simulation week,
    // derived from the project start date — not from today's date.
    let simStart = new Date();
    if (instanceId) {
      const { data: inst } = await context.supabase
        .from("project_instances")
        .select("started_at")
        .eq("id", instanceId)
        .maybeSingle();
      if (inst?.started_at) simStart = new Date(inst.started_at);
    }
    const weekDate = new Date(simStart);
    weekDate.setDate(weekDate.getDate() + (sim_week - 1) * 7);
    const week_start = data.week_start ?? mondayOf(weekDate);
    // Batch 2: block empty submissions. Weak-but-genuine attempts still pass.
    if (data.submit) {
      const missing: string[] = [];
      const wc = (s?: string) => (s ?? "").trim().split(/\s+/).filter(Boolean).length;
      if (wc(data.achievements) < 5) missing.push("Achievements this week");
      if (wc(data.next_week) < 5) missing.push("Plan for next week");
      if (wc(data.risks_blockers) < 3) missing.push("Risks or blockers");
      if (missing.length > 0) {
        throw new Error(
          `This report is not ready to submit. Please complete: ${missing.join(", ")}.`,
        );
      }
    }
    const base = {
      user_id: context.userId,
      project_instance_id: instanceId,
      sim_week,
      week_start,
      rag_summary: data.rag_summary,
      achievements: data.achievements ?? null,
      next_week: data.next_week ?? null,
      risks_blockers: data.risks_blockers ?? null,
      decisions_needed: data.decisions_needed ?? null,
      budget_note: data.budget_note ?? null,
      evidence_refs: data.evidence_refs ?? [],
      submitted_at: data.submit ? new Date().toISOString() : null,
    };
    const { data: row, error } = await context.supabase
      .from("status_reports")
      .upsert(base, { onConflict: "user_id,project_instance_id,sim_week" })
      .select()
      .single();
    if (error) throw error;

    if (data.submit) {
      // AI scores the submitted report
      try {
        const Schema = z.object({
          score: z.number().int().min(0).max(100),
          summary: z.string(),
          strengths: z.array(z.string()),
          weaknesses: z.array(z.string()),
          sponsor_reaction: z.string(),
        });
        const projectCtx = await getProjectCtx(context.supabase, context.userId);
        const prompt = `You are a programme sponsor reviewing a weekly status report from your project coordinator on the "${projectCtx.name}" project.
${projectCtx.domainGuard}

Week: simulation week ${sim_week} (w/c ${week_start})
RAG: ${data.rag_summary}
Achievements:
${data.achievements || "(none)"}

Next week:
${data.next_week || "(none)"}

Risks / blockers:
${data.risks_blockers || "(none)"}

Decisions needed from sponsor:
${data.decisions_needed || "(none)"}

Budget note:
${data.budget_note || "(none)"}

Score 0-100. A good status report has: concrete achievements with evidence, named risks with owners and mitigations, a credible plan for next week, decisions clearly framed for the sponsor, an honest budget line, and an RAG that matches the narrative. Push back hard on vague language, missing owners, or RAG that contradicts the content.`;
        const { object } = await generateObject({
          model: getModel(),
          schema: Schema,
          prompt,
        });
        await context.supabase
          .from("status_reports")
          .update({ ai_score: object.score, ai_feedback: object })
          .eq("id", row.id);

        // Sponsor reaction in inbox
        {
          const roster = await loadRoster(context.supabase, context.userId);
          const sponsor = rosterByRole(roster).sponsor ?? DEFAULT_ROSTER.find((r) => r.role === "sponsor")!;
          await context.supabase.from("inbox_messages").insert({
            user_id: context.userId,
            sender_name: sponsor.name,
            sender_role: sponsor.title,
            subject: `Re: Week ${sim_week} status`,
            body: object.sponsor_reaction,
            tone: object.score >= 70 ? "supportive" : object.score >= 50 ? "curious" : "frustrated",
          });
        }

        // Submitting a credible status report ticks reporting competencies.
        try {
          const ticks = ["p5.status_reporting", "p5.project_updates", "p7.governance_reporting"];
          await applyCompetencyStatus(
            context.supabase,
            context.userId,
            ticks,
            object.score >= 65 ? "mastered" : "drafting",
          );
        } catch (e) {
          console.error("learning journey status-report tick failed", e);
        }
      } catch (e) {
        console.error("status report scoring failed", e);
      }
      try {
        const values = {
          period: `Simulation week ${sim_week}`,
          rag: data.rag_summary,
          achievements: data.achievements ?? "",
          next_week: data.next_week ?? "",
          risks_blockers: data.risks_blockers ?? "",
          decisions_needed: data.decisions_needed ?? "",
          budget_note: data.budget_note ?? "",
        };
        const encoded = encodeSubmission({
          kind: "template",
          template: "status_report",
          values,
          readiness: evaluateStatusReport(values),
        });
        await markSubmittedArtifactTasks(context.supabase, context.userId, {
          template: "status_report",
          linkedTaskId: data.linked_task_id,
          submission: encoded,
        });
      } catch (e) {
        console.error("status report task sync failed", e);
      }
      // Chapter trigger: submitting a status report closes chapter 10.
      try {
        const { tickChapterBySlug } = await import("@/lib/chapters.functions");
        await tickChapterBySlug(context.supabase, context.userId, "status-report");
      } catch (e) {
        console.error("chapter tick (status-report) failed", e);
      }
    }
    return row;
  });

/* ============= BUDGET ============= */

const DEFAULT_BUDGET: Array<{ category: string; description: string; amount: number }> = [
  { category: "Software & Licensing", description: "CareSoft platform licences (12 sites x 12 months)", amount: 430000 },
  { category: "Implementation", description: "CareSoft implementation services", amount: 230000 },
  { category: "Hardware", description: "Tablets, docks, network upgrades", amount: 170000 },
  { category: "Training", description: "Staff training across 12 care homes", amount: 145000 },
  { category: "Internal Resources", description: "Coordinator, BA, clinical SME time", amount: 116000 },
  { category: "Contingency", description: "10% contingency", amount: 109000 },
];

export const seedBudgetIfEmpty = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .handler(async ({ context }) => {
    const instanceId = await activeInstanceId(context.supabase, context.userId);
    let q = context.supabase
      .from("budget_lines")
      .select("*", { count: "exact", head: true })
      .eq("user_id", context.userId);
    if (instanceId) q = q.eq("project_instance_id", instanceId);
    const { count } = await q;
    if ((count ?? 0) > 0) return { seeded: false };

    // Each scenario has its own baseline cost structure; fall back to the
    // Digital Care Records baseline when a template has no scenario pack.
    let baseline = DEFAULT_BUDGET;
    if (instanceId) {
      const { data: inst } = await context.supabase
        .from("project_instances")
        .select("project_templates(slug)")
        .eq("id", instanceId)
        .maybeSingle();
      const sc = scenarioFor((inst as any)?.project_templates?.slug);
      if (sc) baseline = sc.budget;
    }

    const rows = baseline.map((b) => ({
      user_id: context.userId,
      project_instance_id: instanceId ?? undefined,
      category: b.category,
      description: b.description,
      amount: b.amount,
      kind: "planned" as const,
    }));
    // Idempotent: the partial unique index on (user_id, project_instance_id,
    // category, description, kind) makes a concurrent second seed a no-op.
    // Do not name an ON CONFLICT target here: PostgreSQL requires the index's
    // WHERE predicate for a targeted upsert, while unrestricted DO NOTHING
    // matches the partial index correctly.
    const { error } = await context.supabase
      .from("budget_lines")
      .upsert(rows, { ignoreDuplicates: true });
    if (error) throw error;
    return { seeded: true };
  });

export const listBudget = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const instanceId = await activeInstanceId(context.supabase, context.userId);
    let query = context.supabase
      .from("budget_lines")
      .select("*")
      .eq("user_id", context.userId);
    if (instanceId) query = query.eq("project_instance_id", instanceId);
    const { data, error } = await query.order("line_date", { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

export const addBudgetLine = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) =>
    z.object({
      category: z.string().min(1),
      description: z.string().optional(),
      amount: z.number(),
      kind: z.enum(["planned", "actual", "invoice", "forecast"]),
      vendor: z.string().optional(),
      line_date: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("budget_lines")
      .insert({ user_id: context.userId, ...data })
      .select()
      .single();
    if (error) throw error;
    // Chapter trigger: first budget line closes the budget-lock chapter.
    try {
      const { tickChapterBySlug } = await import("@/lib/chapters.functions");
      await tickChapterBySlug(context.supabase, context.userId, "budget-lock");
    } catch (e) {
      console.error("chapter tick (budget-lock) failed", e);
    }
    return row;
  });

export const deleteBudgetLine = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("budget_lines")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw error;
    return { ok: true };
  });

/* ============= CHANGE REQUESTS ============= */

export const listChangeRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("change_requests")
      .select("*")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

export const generateChangeRequest = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .handler(async ({ context }) => {
    const Schema = z.object({
      title: z.string(),
      description: z.string(),
      requested_by: z.string(),
      cost_impact: z.number(),
      schedule_impact_days: z.number().int(),
      risk_impact: z.enum(["low", "medium", "high"]),
    });
    const pctx = await getProjectCtx(context.supabase, context.userId);
    const roster = await loadRoster(context.supabase, context.userId);
    const cast = roster.map((r) => `${r.name} (${r.title})`).join(", ");
    const prompt = `Generate ONE realistic change request for the "${pctx.name}" project${pctx.description ? ` — ${pctx.description}` : ""}.
${pctx.domainGuard}

Pick a plausible requester from this cast: ${cast}. Use their exact name in requested_by.

Be specific to the project domain: name a concrete scope change (e.g. add a module, extend a phase, swap a tool, vendor adds cost for a new integration). cost_impact in GBP (can be negative for descope). schedule_impact_days can be negative. risk_impact reflects whether this raises overall project risk.`;
    const { object } = await generateObject({ model: getModel(), schema: Schema, prompt });
    const { data: row, error } = await context.supabase
      .from("change_requests")
      .insert({ user_id: context.userId, ...object })
      .select()
      .single();
    if (error) throw error;
    return row;
  });

export const decideChangeRequest = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid(),
      decision: z.enum(["approved", "rejected"]),
      impact_assessment: z.string().min(10),
      decision_notes: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: cr } = await context.supabase
      .from("change_requests")
      .select("*")
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .single();
    if (!cr) throw new Error("Not found");

    await context.supabase
      .from("change_requests")
      .update({
        status: data.decision,
        impact_assessment: data.impact_assessment,
        decision_notes: data.decision_notes ?? null,
        decided_at: new Date().toISOString(),
      })
      .eq("id", data.id);

    // If approved, post the cost to budget as a forecast line
    if (data.decision === "approved" && Number(cr.cost_impact) !== 0) {
      await context.supabase.from("budget_lines").insert({
        user_id: context.userId,
        category: "Change Requests",
        description: `CR: ${cr.title}`,
        amount: cr.cost_impact,
        kind: "forecast",
        vendor: cr.requested_by,
      });
    }

    // Stakeholder reaction — finance lead celebrates / disappointed requester pushes back.
    const roster = await loadRoster(context.supabase, context.userId);
    const byRole = rosterByRole(roster);
    const byName = rosterByName(roster);
    const reactorMember =
      data.decision === "approved"
        ? byRole.finance ?? byRole.sponsor ?? roster[0]
        : byName[cr.requested_by] ?? roster[0];
    const reactor = reactorMember?.name ?? cr.requested_by;
    const reactorRole = reactorMember?.title ?? "Stakeholder";
    await context.supabase.from("inbox_messages").insert({
      user_id: context.userId,
      sender_name: reactor,
      sender_role: reactorRole,
      subject: `Re: CR — ${cr.title}`,
      body: data.decision === "approved"
        ? `Noted that CR "${cr.title}" has been approved. I'll need the updated forecast and a revised funding ask routed through governance by end of week. Your impact assessment is on file.`
        : `Disappointed but I understand the decision on "${cr.title}". I'd like to discuss alternatives — can we book 30 minutes this week? The original need hasn't gone away.`,
      tone: data.decision === "approved" ? "neutral" : "frustrated",
    });

    // If approved, generate a follow-up implementation task tied back to this CR
    // so it shows up on the board/hero with a clear link to the source CR.
    if (data.decision === "approved" && !cr.linked_task_id) {
      const { data: newTask } = await context.supabase
        .from("tasks")
        .insert({
          user_id: context.userId,
          title: `Implement CR: ${cr.title}`,
          description: `Approved change request from ${cr.requested_by}.\n\n${cr.description}\n\nCost impact: £${cr.cost_impact}. Schedule impact: ${cr.schedule_impact_days} day(s). Risk: ${cr.risk_impact}.`,
          completion_action:
            "Update the plan, budget and RAID to reflect this approved change, then notify affected stakeholders.",
          category: "planning",
          linked_area: "budget",
          linked_stakeholder: cr.requested_by,
          linked_module_route: "/app/changes",
          priority: cr.risk_impact === "high" ? "high" : "medium",
          status: "todo",
          source: "change_request",
          source_ref: cr.id,
        })
        .select("id")
        .maybeSingle();
      if (newTask?.id) {
        await context.supabase
          .from("change_requests")
          .update({ linked_task_id: newTask.id })
          .eq("id", data.id);
      }
    }

    return { ok: true };
  });

export const createChangeRequest = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) =>
    z.object({
      title: z.string().min(3).max(140),
      description: z.string().min(10),
      requested_by: z.string().min(2).max(80),
      cost_impact: z.number(),
      schedule_impact_days: z.number().int(),
      risk_impact: z.enum(["low", "medium", "high"]),
      impact_assessment: z.string().min(10),
      linked_task_id: z.string().uuid().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("change_requests")
      .insert({
        user_id: context.userId,
        title: data.title,
        description: data.description,
        requested_by: data.requested_by,
        cost_impact: data.cost_impact,
        schedule_impact_days: data.schedule_impact_days,
        risk_impact: data.risk_impact,
        impact_assessment: data.impact_assessment,
        status: "submitted",
        origin: "authored",
        linked_task_id: data.linked_task_id ?? null,
      })
      .select()
      .single();
    if (error) throw error;

    // Sponsor acknowledges the CR the learner authored.
    const roster = await loadRoster(context.supabase, context.userId);
    const byRole = rosterByRole(roster);
    const sponsor = byRole.sponsor ?? roster[0];
    if (sponsor) {
      await context.supabase.from("inbox_messages").insert({
        user_id: context.userId,
        sender_name: sponsor.name,
        sender_role: sponsor.title,
        subject: `Received: CR — ${data.title}`,
        body: `Thanks — I've received your change request and impact assessment. I'll bring this to the change board and come back with a decision.`,
        tone: "neutral",
      });
    }
    return row;
  });

/* ============= PHASE GATES ============= */

// Canonical six-phase model — see src/lib/phases.ts. Gates exist for every
// phase and a pass advances the project exactly one phase forward.
const PHASES = PHASE_KEYS;

async function activeInstanceId(supabase: any, userId: string): Promise<string | null> {
  const { data } = await supabase
    .from("profiles")
    .select("current_project_instance_id")
    .eq("id", userId)
    .maybeSingle();
  return (data?.current_project_instance_id as string | null) ?? null;
}

export const listGates = createServerFn({ method: "GET" })
  .middleware([requireProgrammeAccess])
  .handler(async ({ context }) => {
    const instanceId = await activeInstanceId(context.supabase, context.userId);
    const scoped = (q: any) => (instanceId ? q.eq("project_instance_id", instanceId) : q);

    let { data } = await scoped(
      context.supabase.from("phase_gates").select("*").eq("user_id", context.userId),
    );
    let rows = data ?? [];

    // Backfill any phase that has no gate row yet (older runs only had four).
    const missing = PHASES.filter((p: PhaseKey) => !rows.some((g: any) => g.phase === p));
    if (missing.length > 0) {
      const { data: inserted } = await context.supabase
        .from("phase_gates")
        .insert(
          missing.map((p) => ({
            user_id: context.userId,
            project_instance_id: instanceId,
            phase: p,
            status:
              p === "initiation" && rows.length === 0 ? ("open" as const) : ("locked" as const),
          })),
        )
        .select();
      rows = [...rows, ...(inserted ?? [])];
    }

    return rows.sort(
      (a: any, b: any) =>
        PHASES.indexOf(a.phase as PhaseKey) - PHASES.indexOf(b.phase as PhaseKey),
    );
  });

export const submitGate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      phase: z.enum(PHASES),
      defence: z.string().min(20),
      /** Set after the learner has been shown the outstanding-work warning. */
      acknowledgeOutstanding: z.boolean().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    {
      const { assertProgrammeAccess } = await import("./access.server");
      await assertProgrammeAccess(supabase, userId);
    }

    const instanceId = await activeInstanceId(supabase, userId);
    const scoped = (q: any) => (instanceId ? q.eq("project_instance_id", instanceId) : q);

    // ---- Progression guards -------------------------------------------------
    // 1. The gate can only be defended for the phase the learner is actually in.
    const { data: stateRow } = await scoped(
      supabase.from("simulation_state").select("phase").eq("user_id", userId),
    ).maybeSingle();
    const currentPhase = normalisePhase(stateRow?.phase as string | undefined);
    if (currentPhase && currentPhase !== data.phase) {
      return {
        blocked: true as const,
        reason: "wrong_phase" as const,
        currentPhase,
        message: `You are currently in ${PHASE_LABELS[currentPhase]}. Only the ${GATE_LABELS[currentPhase]} can be defended right now.`,
      };
    }

    // 2. The phase readiness checklist must be satisfied — no hidden conditions.
    const { getPhaseProgress } = await import("@/lib/phase.functions");
    const progress = await getPhaseProgress();
    if (!progress.gateReady) {
      return {
        blocked: true as const,
        reason: "not_ready" as const,
        currentPhase: progress.phase,
        outstanding: progress.outstanding.map((it) => ({
          key: it.key,
          label: it.label,
          pct: it.pct,
          route: it.route,
        })),
        message: `${progress.outstanding.length} ${PHASE_LABELS[progress.phase]} deliverable${
          progress.outstanding.length === 1 ? "" : "s"
        } still outstanding before this gate can be defended.`,
      };
    }

    // Pull artefacts for the AI panel (scoped to this project instance)
    const [{ data: docs }, { data: raid }, { data: reports }, { data: changes }, { data: gates }] =
      await Promise.all([
        scoped(supabase.from("documents").select("title,quality_score,status").eq("user_id", userId)),
        scoped(supabase.from("raid_items").select("kind,title,severity,status,mitigation").eq("user_id", userId)),
        scoped(supabase.from("status_reports").select("week_start,rag_summary,ai_score").eq("user_id", userId)),
        scoped(supabase.from("change_requests").select("title,status,decision_notes").eq("user_id", userId)),
        scoped(supabase.from("phase_gates").select("*").eq("user_id", userId)),
      ]);

    const Schema = z.object({
      decision: z.enum(["passed", "failed"]),
      score: z.number().int().min(0).max(100),
      summary: z.string(),
      strengths: z.array(z.string()),
      concerns: z.array(z.string()),
      conditions: z.array(z.string()),
    });

    const pctx = await getProjectCtx(supabase, userId);
    const roster = await loadRoster(supabase, userId);
    const boardRoles = roster
      .filter((r) => ["sponsor", "pm", "finance", "tech", "operations", "clinical", "admin"].includes(r.role))
      .map((r) => `${r.name} (${r.title})`)
      .join(", ") || "Sponsor, PM, Finance Lead";
    const prompt = `You are the governance board (${boardRoles}) holding the ${data.phase.toUpperCase()} phase gate review for the "${pctx.name}" project${pctx.description ? ` — ${pctx.description}` : ""}.
${pctx.domainGuard}

Coordinator's defence:
${data.defence}

Evidence on file:
- Documents: ${JSON.stringify(docs)}
- RAID items: ${JSON.stringify(raid)}
- Recent status reports: ${JSON.stringify(reports)}
- Change decisions: ${JSON.stringify(changes)}
- Phase deliverable checklist: ${JSON.stringify(progress.items.map((i) => ({ item: i.label, pct: i.pct })))}

Decide: pass or fail this gate. Score 0-100. Be tough but fair. Failed means the phase cannot close — list specific conditions for re-review. Passed may still come with conditions. Concerns must be concrete (not "more detail needed" — name what is missing).`;

    const { object } = await generateObject({ model: getModel(), schema: Schema, prompt });

    await scoped(supabase
      .from("phase_gates")
      .update({
        status: object.decision,
        score: object.score,
        feedback: object,
        decided_at: new Date().toISOString(),
      })
      .eq("user_id", userId)
      .eq("phase", data.phase));

    // Pass advances the project exactly ONE phase and opens only the next gate.
    if (object.decision === "passed") {
      const next = nextPhase(data.phase as PhaseKey);
      if (next) {
        const nextGate = (gates ?? []).find((g: any) => g.phase === next);
        if (nextGate && nextGate.status === "locked") {
          await supabase
            .from("phase_gates")
            .update({ status: "open", opened_at: new Date().toISOString() })
            .eq("id", nextGate.id);
        } else if (!nextGate) {
          await supabase.from("phase_gates").insert({
            user_id: userId,
            project_instance_id: instanceId,
            phase: next,
            status: "open",
            opened_at: new Date().toISOString(),
          });
        }
        // Fast-forward the project clock so day/week never lag behind the phase.
        const { data: clock } = await scoped(
          supabase.from("simulation_state").select("current_day").eq("user_id", userId),
        ).maybeSingle();
        const targetDay = Math.max(clock?.current_day ?? 1, PHASE_START_DAY[next]);
        await scoped(supabase
          .from("simulation_state")
          .update({ phase: next, current_day: targetDay, current_week: weekOfDay(targetDay) })
          .eq("user_id", userId));
        if (instanceId) {
          await supabase
            .from("project_instances")
            .update({ current_phase: next })
            .eq("id", instanceId);
        }
      }
      // Chapter triggers: pilot gate closes ch.8, any later passed gate closes ch.11.
      try {
        const { tickChapterBySlug } = await import("@/lib/chapters.functions");
        if (data.phase === "execution" || data.phase === "go-live") {
          await tickChapterBySlug(supabase, userId, "pilot-golive");
        }
        await tickChapterBySlug(supabase, userId, "phase-gate");
      } catch (e) {
        console.error("chapter tick (phase-gate) failed", e);
      }
    }

    return { blocked: false as const, ...object, advancedTo: object.decision === "passed" ? nextPhase(data.phase as PhaseKey) : null };
  });

/* ============= MEETINGS ============= */

type Attendee = { role_key: string; name: string; role: string; persona: string };
type TranscriptTurn = {
  at: string;
  kind: "speaker" | "user" | "system";
  speaker_name: string;
  speaker_role: string;
  role_key: string;
  body: string;
};

// Meeting attendees are derived from the active project's roster — see
// `attendeesForKind()` and `memberToAttendee()` above.

export const listMeetings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("meetings")
      .select("*")
      .eq("user_id", context.userId)
      .order("scheduled_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  });

export const createMeeting = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) =>
    z.object({
      kind: z.enum(["standup", "steering", "vendor", "retro"]),
      title: z.string().min(1),
      agenda: z.string().optional(),
      scheduled_at: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const roster = await loadRoster(context.supabase, context.userId);
    const attendees = attendeesForKind(roster, data.kind);
    const { data: row, error } = await context.supabase
      .from("meetings")
      .insert({
        user_id: context.userId,
        ...data,
        scheduled_at: data.scheduled_at ?? new Date().toISOString(),
        attendees: attendees as unknown as NonNullable<Json>,
        transcript: [] as unknown as NonNullable<Json>,
      })
      .select()
      .single();
    if (error) throw error;
    return row;
  });

/* Live, interactive meeting */

async function loadMeeting(supabase: any, userId: string, id: string) {
  const { data: meeting, error } = await supabase
    .from("meetings").select("*").eq("id", id).eq("user_id", userId).single();
  if (error || !meeting) throw new Error("Meeting not found");
  return meeting;
}

function transcriptOf(meeting: any): TranscriptTurn[] {
  return Array.isArray(meeting.transcript) ? (meeting.transcript as TranscriptTurn[]) : [];
}
function attendeesOf(meeting: any): Attendee[] {
  return Array.isArray(meeting.attendees) ? (meeting.attendees as Attendee[]) : [];
}

export const listAttendeeRoster = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const roster = await loadRoster(context.supabase, context.userId);
    return roster.map(memberToAttendee);
  });

export const addMeetingAttendee = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid(),
      role_key: z.string().optional(),
      custom: z
        .object({
          name: z.string().min(1),
          role: z.string().min(1),
          persona: z.string().optional(),
        })
        .optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const meeting = await loadMeeting(context.supabase, context.userId, data.id);
    const current = attendeesOf(meeting);
    const roster = await loadRoster(context.supabase, context.userId);
    const byRole = rosterByRole(roster);
    let toAdd: Attendee | undefined;
    if (data.role_key && byRole[data.role_key]) {
      toAdd = memberToAttendee(byRole[data.role_key]);
    } else if (data.custom) {
      const slug = data.custom.name.toLowerCase().replace(/[^a-z0-9]+/g, "_").slice(0, 24) || `guest_${Date.now()}`;
      toAdd = {
        role_key: `custom_${slug}_${Math.random().toString(36).slice(2, 6)}`,
        name: data.custom.name,
        role: data.custom.role,
        persona: data.custom.persona || `${data.custom.role}. Speaks from their domain expertise, asks pointed questions, and pushes back when something doesn't add up.`,
      };
    }
    if (!toAdd) throw new Error("Nothing to add");
    if (current.some((a) => a.role_key === toAdd!.role_key)) return meeting;
    const next = [...current, toAdd];
    const { data: row, error } = await context.supabase
      .from("meetings")
      .update({ attendees: next as unknown as NonNullable<Json> })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw error;
    return row;
  });

export const removeMeetingAttendee = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) =>
    z.object({ id: z.string().uuid(), role_key: z.string() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const meeting = await loadMeeting(context.supabase, context.userId, data.id);
    const next = attendeesOf(meeting).filter((a) => a.role_key !== data.role_key);
    const { data: row, error } = await context.supabase
      .from("meetings")
      .update({ attendees: next as unknown as NonNullable<Json> })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw error;
    return row;
  });

export const startMeeting = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const meeting = await loadMeeting(context.supabase, context.userId, data.id);
    const attendees = attendeesOf(meeting);
    const roster = await loadRoster(context.supabase, context.userId);
    if (attendees.length === 0) {
      const fresh = attendeesForKind(roster, meeting.kind);
      await context.supabase.from("meetings").update({ attendees: fresh as unknown as NonNullable<Json> }).eq("id", meeting.id);
    }
    // Opening turn: PM (or first attendee) frames the meeting.
    const list = attendees.length ? attendees : attendeesForKind(roster, meeting.kind);
    const opener = list.find((a) => a.role_key === "pm") ?? list[0];
    if (!opener) return meeting;
    const transcript = transcriptOf(meeting);
    if (transcript.length > 0) return meeting;

    const pctx = await getProjectCtx(context.supabase, context.userId);
    const prompt = `You are ${opener.name}, ${opener.role}. ${opener.persona}
You are opening a ${meeting.kind} meeting titled "${meeting.title}" on the "${pctx.name}" project${pctx.description ? ` (${pctx.description})` : ""}.
${pctx.domainGuard}
Agenda: ${meeting.agenda || "(none — set the frame yourself in 1 sentence)"}

Open the meeting in 1-2 sentences. Greet the room, name what we're here to resolve, and hand off to the next person with a specific question. Plain spoken, no fluff.`;
    const { text } = await generateText({ model: getModel(), prompt });
    const turn: TranscriptTurn = {
      at: new Date().toISOString(),
      kind: "speaker",
      speaker_name: opener.name,
      speaker_role: opener.role,
      role_key: opener.role_key,
      body: text.trim(),
    };
    const { data: row } = await context.supabase
      .from("meetings")
      .update({ transcript: [turn] as unknown as NonNullable<Json>, attendees: list as unknown as NonNullable<Json> })
      .eq("id", meeting.id)
      .select()
      .single();
    return row;
  });

export const speakInMeeting = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) =>
    z.object({ id: z.string().uuid(), body: z.string().min(1) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const meeting = await loadMeeting(context.supabase, context.userId, data.id);
    const transcript = transcriptOf(meeting);
    const turn: TranscriptTurn = {
      at: new Date().toISOString(),
      kind: "user",
      speaker_name: "You (Coordinator)",
      speaker_role: "Project Coordinator",
      role_key: "user",
      body: data.body.trim(),
    };
    const next = [...transcript, turn];
    const { data: row } = await context.supabase
      .from("meetings").update({ transcript: next as unknown as NonNullable<Json> }).eq("id", meeting.id).select().single();
    return row;
  });

export const noteInMeeting = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) =>
    z.object({ id: z.string().uuid(), body: z.string().min(1) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const meeting = await loadMeeting(context.supabase, context.userId, data.id);
    const transcript = transcriptOf(meeting);
    const turn: TranscriptTurn = {
      at: new Date().toISOString(),
      kind: "system",
      speaker_name: "Minutes",
      speaker_role: "Coordinator notes",
      role_key: "minutes",
      body: data.body.trim(),
    };
    const { data: row } = await context.supabase
      .from("meetings").update({ transcript: [...transcript, turn] as unknown as NonNullable<Json> }).eq("id", meeting.id).select().single();
    return row;
  });

export const advanceMeeting = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid(),
      role_key: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const meeting = await loadMeeting(context.supabase, context.userId, data.id);
    let attendees = attendeesOf(meeting);
    if (attendees.length === 0) {
      const roster = await loadRoster(context.supabase, context.userId);
      attendees = attendeesForKind(roster, meeting.kind);
    }
    const transcript = transcriptOf(meeting);

    let speaker: Attendee | undefined;
    if (data.role_key) {
      speaker = attendees.find((a) => a.role_key === data.role_key);
    }
    if (!speaker) {
      // Pick an attendee who hasn't spoken in the last 2 turns; otherwise random.
      const recent = transcript.slice(-2).map((t) => t.role_key);
      const eligible = attendees.filter((a) => !recent.includes(a.role_key));
      const pool = eligible.length ? eligible : attendees;
      speaker = pool[Math.floor(Math.random() * pool.length)];
    }
    if (!speaker) throw new Error("No attendees");

    const transcriptText = transcript
      .slice(-12)
      .map((t) => `${t.speaker_name} (${t.speaker_role}): ${t.body}`)
      .join("\n\n");

    const pctx = await getProjectCtx(context.supabase, context.userId);
    const prompt = `You are ${speaker.name}, ${speaker.role}, in a live ${meeting.kind} meeting on the "${pctx.name}" project${pctx.description ? ` (${pctx.description})` : ""}.
${pctx.domainGuard}
Persona: ${speaker.persona}

Meeting: "${meeting.title}"
Agenda: ${meeting.agenda || "(none)"}
Other people in the room: ${attendees.filter((a) => a.role_key !== speaker.role_key).map((a) => `${a.name} (${a.role})`).join(", ")}

Transcript so far:
${transcriptText || "(meeting just started)"}

Speak ONLY as ${speaker.name}. 1-3 sentences. Stay in character. React to what was just said — agree, push back, raise a concern, or ask a sharp question. Reference specifics from the project where natural. Do not narrate, do not write stage directions, no quotes around your line. Just speak.`;

    const { text } = await generateText({ model: getModel(), prompt });
    const turn: TranscriptTurn = {
      at: new Date().toISOString(),
      kind: "speaker",
      speaker_name: speaker.name,
      speaker_role: speaker.role,
      role_key: speaker.role_key,
      body: text.trim(),
    };
    const { data: row } = await context.supabase
      .from("meetings")
      .update({ transcript: [...transcript, turn] as unknown as NonNullable<Json>, attendees: attendees as unknown as NonNullable<Json> })
      .eq("id", meeting.id)
      .select()
      .single();
    return row;
  });

export const holdMeeting = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid(),
      decisions: z.string().optional(),
      minutes: z.string().optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: meeting } = await context.supabase
      .from("meetings")
      .select("*")
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .single();
    if (!meeting) throw new Error("Not found");

    let ai_summary: string | null = null;
    try {
      const pctx = await getProjectCtx(context.supabase, context.userId);
      const { text } = await generateText({
        model: getModel(),
        prompt: `Summarise this ${meeting.kind} meeting on the "${pctx.name}" project in 3-5 bullet points covering decisions, actions (with owners), and unresolved questions. Be terse and workplace-realistic.
${pctx.domainGuard}

Agenda:
${meeting.agenda ?? "(none)"}

Decisions captured:
${data.decisions ?? "(none)"}

Minutes:
${data.minutes ?? "(none)"}`,
      });
      ai_summary = text;
    } catch (e) {
      console.error("meeting summary failed", e);
    }

    const { data: row, error } = await context.supabase
      .from("meetings")
      .update({
        decisions: data.decisions ?? null,
        minutes: data.minutes ?? null,
        ai_summary,
        held: true,
      })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw error;
    // Chapter trigger: a closed vendor / kickoff meeting completes ch.4.
    try {
      const hay = `${(meeting as any).title ?? ""} ${(meeting as any).kind ?? ""}`.toLowerCase();
      if (/(vendor|kickoff|kick-off)/.test(hay)) {
        const { tickChapterBySlug } = await import("@/lib/chapters.functions");
        await tickChapterBySlug(context.supabase, context.userId, "vendor-kickoff");
      }
    } catch (e) {
      console.error("chapter tick (vendor-kickoff) failed", e);
    }
    return row;
  });

export const autoMinutes = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const meeting = await loadMeeting(context.supabase, context.userId, data.id);
    const transcript = transcriptOf(meeting);
    if (transcript.length === 0) {
      throw new Error("Nothing to capture yet — start the meeting first.");
    }
    const transcriptText = transcript
      .map((t) =>
        t.kind === "system"
          ? `[Note] ${t.body}`
          : `${t.speaker_name} (${t.speaker_role}): ${t.body}`,
      )
      .join("\n\n");

    const pctx = await getProjectCtx(context.supabase, context.userId);
    const prompt = `You are taking minutes for a ${meeting.kind} meeting titled "${meeting.title}" on the "${pctx.name}" project.
${pctx.domainGuard}

Transcript:
${transcriptText}

Return THREE labelled sections, plain text, no markdown headers, no preamble:

DECISIONS:
- bullet list of concrete decisions made (with owner if named). If none, write "None yet."

MINUTES:
- terse bullet minutes of what was discussed, in chronological order. Attribute points to speakers by first name.

SUMMARY:
2-3 sentence executive summary covering outcome, risks raised, and next steps.`;

    const { text } = await generateText({ model: getModel(), prompt });

    const grab = (label: string) => {
      const re = new RegExp(`${label}:\\s*([\\s\\S]*?)(?=\\n[A-Z]{4,}:|$)`, "i");
      return text.match(re)?.[1]?.trim() ?? "";
    };
    const decisions = grab("DECISIONS");
    const minutes = grab("MINUTES");
    const summary = grab("SUMMARY");

    return {
      decisions: decisions || null,
      minutes: minutes || null,
      summary: summary || null,
      raw: text,
    };
  });

export const sendMinutesToAttendees = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const supabase = context.supabase;
    const uid = context.userId;
    const meeting = await loadMeeting(supabase, uid, data.id);
    if (!meeting.held) throw new Error("Close the meeting first.");
    if (!meeting.minutes && !meeting.ai_summary && !meeting.decisions) {
      throw new Error("Capture minutes before sending.");
    }
    const attendees = attendeesOf(meeting);
    if (attendees.length === 0) throw new Error("No attendees to send minutes to.");

    const subject = `Minutes — ${meeting.title}`;
    const body =
      `Hi team,\n\nThanks for joining the ${meeting.kind} on "${meeting.title}". ` +
      `Minutes are below for your records.\n\n` +
      (meeting.decisions ? `DECISIONS\n${meeting.decisions}\n\n` : "") +
      (meeting.minutes ? `MINUTES\n${meeting.minutes}\n\n` : "") +
      (meeting.ai_summary ? `SUMMARY\n${meeting.ai_summary}\n\n` : "") +
      `Please flag corrections by reply.\n\nCoordinator`;

    const threadId = crypto.randomUUID();
    const toRoles = attendees.map((a) => a.role_key);

    // One outbound comms record covering all recipients
    await supabase.from("comms_messages").insert({
      user_id: uid,
      thread_id: threadId,
      direction: "outbound",
      from_role: "coordinator",
      to_roles: toRoles,
      msg_type: "Update",
      subject,
      body,
      attachment_kind: null,
      attachment_ref: meeting.id,
      attachment_label: `Meeting minutes · ${meeting.title}`,
    });

    // Drop a delivery confirmation into the user's inbox per attendee so it's
    // visible that the minutes were actually sent out.
    for (const a of attendees) {
      await supabase.from("inbox_messages").insert({
        user_id: uid,
        sender_name: a.name,
        sender_role: a.role,
        subject: `Re: ${subject}`,
        body: `Got the minutes — thanks. I'll come back if anything looks off.\n\n${a.name}`,
        tone: "supportive",
      });
    }

    const sentAt = new Date().toISOString();
    const { data: row, error } = await supabase
      .from("meetings")
      .update({ minutes_sent_at: sentAt })
      .eq("id", meeting.id)
      .select()
      .single();
    if (error) throw error;

    // Auto-close any task that looks like a "send minutes" follow-up for
    // this meeting so the user doesn't have to tick it off manually.
    const titleFrag = meeting.title.split(/\s+/).slice(0, 3).join(" ").toLowerCase();
    const { data: openTasks } = await supabase
      .from("tasks")
      .select("id,title,status")
      .eq("user_id", uid)
      .neq("status", "done");
    const closed: string[] = [];
    for (const t of openTasks ?? []) {
      const tt = (t.title ?? "").toLowerCase();
      const isMinutesTask = tt.includes("minute") || tt.includes("minutes");
      const isSendTask = ["send", "circulate", "distribute", "share", "email", "attendee"].some((word) => tt.includes(word));
      if (isMinutesTask && (isSendTask || tt.includes(titleFrag) || tt.includes(meeting.kind))) {
        await supabase
          .from("tasks")
          .update({ status: "done", completed_at: new Date().toISOString() })
          .eq("id", t.id)
          .eq("user_id", uid);
        closed.push(t.id);
      }
    }

    return { ok: true, recipients: attendees.length, sent_at: sentAt, closed_tasks: closed.length, meeting: row };
  });

/* ============= MEETING ACTION ITEMS → TASKS ============= */

const ActionItemSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(400).optional().default(""),
  owner: z.string().max(80).optional().default(""),
  due_hint: z.string().max(60).optional().default(""),
  linked_area: z
    .enum(["risk", "budget", "documents", "meetings", "gates", "comms", "stakeholders", "reports", "changes", "charter", "vendors"])
    .optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
});
const ActionsSchema = z.object({ actions: z.array(ActionItemSchema).max(8) });

const AREA_TO_ROUTE_LOCAL: Record<string, string> = {
  budget: "/app/budget",
  risk: "/app/raid",
  documents: "/app/documents",
  meetings: "/app/meetings",
  gates: "/app/gates",
  comms: "/app/comms",
  charter: "/app/charter",
  vendors: "/app/comms",
  stakeholders: "/app/stakeholders",
  reports: "/app/reports",
  changes: "/app/changes",
};

export const extractMeetingActionItems = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const meeting = await loadMeeting(supabase, userId, data.id);
    const transcript = transcriptOf(meeting);
    const src =
      (meeting.decisions ? `DECISIONS:\n${meeting.decisions}\n\n` : "") +
      (meeting.minutes ? `MINUTES:\n${meeting.minutes}\n\n` : "") +
      (transcript.length
        ? `TRANSCRIPT:\n${transcript
            .map((t) => (t.kind === "system" ? `[Note] ${t.body}` : `${t.speaker_name}: ${t.body}`))
            .join("\n")}`
        : "");
    if (!src.trim()) throw new Error("Nothing to extract — capture minutes first.");

    const pctx = await getProjectCtx(supabase, userId);
    const prompt = `You are the project coordinator turning meeting output into concrete tasks for the "${pctx.name}" project.
${pctx.domainGuard}

Meeting: ${meeting.title} (${meeting.kind})

Source:
${src}

Extract 1–6 concrete action items. Each MUST be a real doable next step (not "discuss further"). For each:
- title: imperative, <= 90 chars
- description: one sentence of context; include what "done" looks like
- owner: person named in the meeting who owns it (empty string if none)
- due_hint: any timing said aloud ("by Friday", "before steerco"), empty if none
- linked_area: pick the most relevant Atlas module
- priority: default medium; use high when the meeting called it urgent

Return only the JSON.`;

    const { object } = await generateObject({ model: getModel(), schema: ActionsSchema, prompt });
    const actions = object.actions ?? [];
    if (actions.length === 0) return { created: 0, tasks: [] };

    const rows = actions.map((a) => ({
      user_id: userId,
      title: a.title,
      description: [a.description, a.owner ? `Owner: ${a.owner}` : null, a.due_hint ? `Due: ${a.due_hint}` : null]
        .filter(Boolean)
        .join(" · "),
      priority: a.priority,
      category: "Meetings" as const,
      linked_area: a.linked_area ?? "meetings",
      linked_module_route: AREA_TO_ROUTE_LOCAL[a.linked_area ?? "meetings"] ?? "/app/meetings",
      completion_action: `From meeting "${meeting.title}"`,
      source: "meeting" as const,
    }));

    const { data: inserted, error } = await supabase.from("tasks").insert(rows).select();
    if (error) throw error;
    return { created: inserted?.length ?? 0, tasks: inserted ?? [] };
  });

/* ============= CONFLICTING STAKEHOLDER ============= */

export const summonConflict = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [{ data: state }, { data: profile }, { data: recentMsgs }, { data: recentCRs }] =
      await Promise.all([
        supabase.from("simulation_state").select("*").eq("user_id", userId).maybeSingle(),
        supabase.from("profiles").select("first_name,preferred_name").eq("id", userId).maybeSingle(),
        supabase.from("inbox_messages").select("sender_name,subject,body").eq("user_id", userId).order("created_at", { ascending: false }).limit(3),
        supabase.from("change_requests").select("title,status").eq("user_id", userId).order("created_at", { ascending: false }).limit(3),
      ]);

    const firstName = profile?.preferred_name?.trim() || profile?.first_name || "the coordinator";

    const Schema = z.object({
      sender_name: z.string(),
      sender_role: z.string(),
      subject: z.string(),
      body: z.string(),
      tone: z.enum(["urgent", "frustrated", "supportive", "curious", "neutral"]),
    });
    const pctx = await getProjectCtx(supabase, userId);
    const roster = await loadRoster(supabase, userId);
    const cast = roster.map((r) => `${r.name} (${r.title}, role:${r.role})`).join("\n- ");
    const prompt = `Generate ONE email where a stakeholder DISAGREES with another stakeholder or with a recent decision on the "${pctx.name}" project. This is real-life project tension, not gameplay.
${pctx.domainGuard}

Cast (pick sender_name and sender_role from here only):
- ${cast}

Pick a realistic disagreement appropriate to this project domain — e.g. finance pushing back on vendor cost, an operations/site lead protesting they're being rushed, a technical lead disputing a sponsor decision that ignores integration risk, a vendor refusing to absorb scope-change cost, or the sponsor questioning why issues are being escalated rather than resolved.

Reference real context. Coordinator: ${firstName}. Project health: ${state?.health}. Recent messages: ${JSON.stringify(recentMsgs)}. Recent change requests: ${JSON.stringify(recentCRs)}.

The email should put ${firstName} in the middle and force a judgement call. Address ${firstName} by first name. 2-4 short paragraphs. Sign off with the stakeholder's name and title.`;

    const { object } = await generateObject({ model: getModel(), schema: Schema, prompt });
    const { data: msg, error } = await supabase
      .from("inbox_messages")
      .insert({ user_id: userId, ...object })
      .select()
      .single();
    if (error) throw error;
    return msg;
  });

/* ============= STAKEHOLDER RELATIONSHIPS ============= */

// Archetype starting sentiment is now keyed by ROLE (not name), so every
// project gets the same disposition baselines regardless of which person
// is filling each seat.
export const ARCHETYPE_SENTIMENT_BY_ROLE: Record<string, number> = {
  sponsor:    0,
  pm:         10,
  finance:    -10,
  tech:       -5,
  operations: -5,
  admin:      0,
  care_home:  -5,
  clinical:   -15,
  vendor:     0,
};

// Backward-compat: legacy modules import `ARCHETYPE_SENTIMENT` keyed by
// stakeholder name. Returning 0 for unknown names is safe because every
// call site uses `?? 0`.
export const ARCHETYPE_SENTIMENT: Record<string, number> = {
  "David Okafor": 0,
  "Sarah Williams": 10,
  "Priya Anand": -10,
  "James Lin": -5,
  "Margaret Hollis": -5,
  "Rachel Stone": -15,
  "CareSoft Ltd": 0,
};

function baselineFor(member: { role: string; name: string } | undefined): number {
  if (!member) return 0;
  return ARCHETYPE_SENTIMENT_BY_ROLE[member.role] ?? ARCHETYPE_SENTIMENT[member.name] ?? 0;
}

export const getStakeholders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const roster = await loadRoster(supabase, userId);
    const { data: rows } = await supabase
      .from("stakeholder_relationships")
      .select("*")
      .eq("user_id", userId);
    const byName = new Map((rows ?? []).map((r) => [r.stakeholder_name, r]));
    return roster.map((s) => {
      const r = byName.get(s.name);
      return {
        name: s.name,
        role: s.title,
        type: s.role,
        seed: s.seed,
        sentiment: r?.sentiment ?? baselineFor(s),
        concerns: (r?.concerns ?? []) as string[],
        notes: r?.notes ?? "",
        interaction_count: r?.interaction_count ?? 0,
        last_interaction: r?.last_interaction ?? null,
      };
    });
  });

export const updateStakeholder = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: { name: string; sentimentDelta?: number; addConcern?: string; removeConcern?: string; notes?: string; bumpInteraction?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const roster = await loadRoster(supabase, userId);
    const book = rosterByName(roster)[data.name];
    if (!book) throw new Error("Unknown stakeholder");

    const { data: existing } = await supabase
      .from("stakeholder_relationships")
      .select("*")
      .eq("user_id", userId)
      .eq("stakeholder_name", data.name)
      .maybeSingle();

    const current = existing ?? {
      sentiment: baselineFor(book),
      concerns: [] as string[],
      notes: "",
      interaction_count: 0,
    };

    let sentiment = current.sentiment + (data.sentimentDelta ?? 0);
    sentiment = Math.max(-100, Math.min(100, sentiment));

    let concerns = [...(current.concerns ?? [])];
    if (data.addConcern && !concerns.includes(data.addConcern)) concerns.push(data.addConcern);
    if (data.removeConcern) concerns = concerns.filter((c) => c !== data.removeConcern);

    const payload = {
      user_id: userId,
      stakeholder_name: data.name,
      role: book.title,
      sentiment,
      concerns,
      notes: data.notes ?? current.notes,
      interaction_count: current.interaction_count + (data.bumpInteraction ? 1 : 0),
      last_interaction: data.bumpInteraction ? new Date().toISOString() : (existing?.last_interaction ?? null),
    };

    const { data: row, error } = await supabase
      .from("stakeholder_relationships")
      .upsert(payload, { onConflict: "user_id,project_instance_id,stakeholder_name" })
      .select()
      .single();
    if (error) throw error;
    // Chapter trigger: once the coordinator has logged notes / sentiment for
    // half the roster, the stakeholder-mapping chapter is complete.
    try {
      const { count } = await supabase
        .from("stakeholder_relationships")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId);
      const threshold = Math.max(3, Math.ceil(roster.length / 2));
      const { tickChapterBySlug } = await import("@/lib/chapters.functions");
      if ((count ?? 0) >= threshold) {
        await tickChapterBySlug(supabase, userId, "stakeholder-mapping");
      }
      // Sentiment-based chapter ticks.
      if (book.role === "clinical" && sentiment >= 40) {
        await tickChapterBySlug(supabase, userId, "clinical-signoff");
      }
      if (book.role === "care_home" && sentiment >= 25) {
        await tickChapterBySlug(supabase, userId, "frontline-pushback");
      }
    } catch (e) {
      console.error("chapter tick (stakeholder-mapping) failed", e);
    }
    return row;
  });

function recoveryTemplate(name: string, member?: RosterMember) {
  if (member?.role === "finance") {
    return {
      subject: "Forecast controls and approval route — follow-up",
      body:
`Hi ${name.split(" ")[0]},

You're right to keep challenging the numbers. I don't want to send another narrative update without giving you the finance control view you need.

I'll separate forecast vs actuals, identify any vendor claims that are outside approved scope, and flag the approval route before any additional spend is treated as agreed. If there is a change request, I'll show cost impact, schedule impact, owner, and the decision needed.

Can you confirm the specific evidence you need before finance will support the next governance update?

Coordinator`,
      reply:
`This is closer to what I need.

Please send the forecast vs actuals and the approval route before the governance pack is finalised. I’m not trying to block the project — I need assurance that cost exposure is visible before decisions are made.

${name.split(" ")[0]}`,
      concern: "Needs forecast vs actuals, cost exposure, and approval route before supporting decisions.",
    };
  }

  return {
    subject: `Relationship reset — ${name}`,
    body:
`Hi ${name},

I can see my previous updates have not fully addressed your concern. I want to reset this properly rather than keep sending more generic replies.

I'll summarise the issue as I understand it, name the owner and next decision, and confirm what evidence you need from me before we move forward.

Coordinator`,
    reply:
`Thanks — that is a better way to handle it.

Please send the clear owner, decision needed, and evidence next. If that is specific enough, I can engage constructively.

${name}`,
    concern: "Needs a specific owner, decision, evidence, and acknowledgement before confidence improves.",
  };
}

export const repairStakeholderRelationship = createServerFn({ method: "POST" })
  .middleware([requireProgrammeAccess])
  .inputValidator((d: unknown) => z.object({ name: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const roster = await loadRoster(supabase, userId);
    const book = rosterByName(roster)[data.name];
    if (!book) throw new Error("Unknown stakeholder");

    const { data: existing } = await supabase
      .from("stakeholder_relationships")
      .select("*")
      .eq("user_id", userId)
      .eq("stakeholder_name", data.name)
      .maybeSingle();

    const currentSentiment = existing?.sentiment ?? baselineFor(book);
    const nextSentiment = Math.max(-10, Math.min(100, currentSentiment + 30));
    const template = recoveryTemplate(data.name, book);
    const threadId = crypto.randomUUID();
    const roleKey = book.role;

    await supabase.from("comms_messages").insert({
      user_id: userId,
      thread_id: threadId,
      direction: "outbound",
      from_role: "coordinator",
      to_roles: [roleKey],
      msg_type: "Request",
      subject: template.subject,
      body: template.body,
      attachment_kind: null,
      attachment_ref: null,
      attachment_label: null,
    });

    await supabase.from("comms_messages").insert({
      user_id: userId,
      thread_id: threadId,
      direction: "inbound",
      from_role: roleKey,
      to_roles: ["coordinator"],
      msg_type: "Update",
      subject: `Re: ${template.subject}`,
      body: template.reply,
      sentiment: "neutral",
    });

    await supabase.from("inbox_messages").insert({
      user_id: userId,
      sender_name: data.name,
      sender_role: book.title,
      subject: `Re: ${template.subject}`,
      body: template.reply,
      tone: nextSentiment >= -19 ? "neutral" : "frustrated",
    });

    const concerns = [...((existing?.concerns ?? []) as string[])];
    if (!concerns.includes(template.concern)) concerns.push(template.concern);

    const { data: row, error } = await supabase
      .from("stakeholder_relationships")
      .upsert(
        {
          user_id: userId,
          stakeholder_name: data.name,
          role: book.title,
          sentiment: nextSentiment,
          concerns,
          notes: existing?.notes ?? "",
          interaction_count: (existing?.interaction_count ?? 0) + 1,
          last_interaction: new Date().toISOString(),
        },
        { onConflict: "user_id,project_instance_id,stakeholder_name" },
      )
      .select()
      .single();
    if (error) throw error;

    return { ok: true, stakeholder: row, subject: template.subject };
  });

/* ============= BATCH 2: BUDGET BRIEFING & REPORTING PACK ============= */

function _weekWindow() {
  const now = new Date();
  const monday = new Date(now);
  const day = monday.getDay();
  monday.setDate(monday.getDate() + (day === 0 ? -6 : 1 - day));
  monday.setHours(0, 0, 0, 0);
  return { start: monday, iso: monday.toISOString().slice(0, 10) };
}

/**
 * Live budget briefing derived from `budget_lines` for the active project.
 * Baseline = sum(planned), Actual = sum(actual+invoice), Forecast = sum(forecast).
 * EAC = actual + forecast. Variance = EAC - baseline. Contingency = 10% of baseline
 * (project convention) minus overspend.
 */
export const getBudgetBriefing = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const projectCtx = await getProjectCtx(supabase, userId);
    const { data: lines } = await supabase
      .from("budget_lines")
      .select("category,amount,kind,vendor,description,line_date")
      .eq("user_id", userId)
      .order("line_date", { ascending: false });
    const rows = lines ?? [];
    let baseline = 0, actual = 0, forecast = 0;
    for (const l of rows) {
      const amt = Number(l.amount) || 0;
      if (l.kind === "planned") baseline += amt;
      else if (l.kind === "forecast") forecast += amt;
      else actual += amt; // actual, invoice
    }
    const eac = actual + forecast;
    const variance = eac - baseline;
    const contingency = Math.max(0, baseline * 0.1 - Math.max(0, variance));
    const recent = rows.slice(0, 3).map((l) => ({
      category: l.category, amount: Number(l.amount), kind: l.kind,
      vendor: l.vendor, description: l.description, line_date: l.line_date,
    }));
    // Latest open budget-related task
    const { data: openTask } = await supabase
      .from("tasks")
      .select("id,title,completion_action,priority,due_at,linked_stakeholder,source_ref,linked_area")
      .eq("user_id", userId)
      .in("status", ["todo", "in_progress", "blocked"])
      .or("linked_area.eq.finance,category.ilike.%budget%,title.ilike.%budget%,title.ilike.%cost%,title.ilike.%forecast%")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return {
      project: projectCtx.name,
      baseline, actual, forecast, eac, variance, contingency,
      recent,
      open_task: openTask ?? null,
    };
  });

/**
 * Live reporting pack: evidence for the current status-report week.
 * Users must interpret this and write their own report — Atlas does NOT
 * auto-generate the report body from it.
 */
export const getReportingPack = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { iso: weekStart } = _weekWindow();

    const [tasksRes, raidRes, crRes, milestonesRes, budgetRes, commsRes] = await Promise.all([
      supabase.from("tasks")
        .select("id,title,status,priority,completed_at,linked_stakeholder,completion_action,due_at")
        .eq("user_id", userId),
      supabase.from("raid_items")
        .select("id,kind,title,severity,status")
        .eq("user_id", userId)
        .in("status", ["open", "mitigating"]),
      supabase.from("change_requests")
        .select("id,title,status,cost_impact,schedule_impact_days")
        .eq("user_id", userId)
        .in("status", ["submitted", "approved"]),
      supabase.from("phase_gates")
        .select("phase,status,updated_at")
        .eq("user_id", userId),
      supabase.from("budget_lines").select("amount,kind").eq("user_id", userId),
      supabase.from("inbox_messages")
        .select("subject,sender_name,tone,created_at")
        .eq("user_id", userId)
        .in("tone", ["frustrated", "concerned", "urgent"])
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    const tasks = tasksRes.data ?? [];
    const completedThisWeek = tasks.filter((t) =>
      ["done", "approved", "completed", "closed"].includes(t.status) &&
      t.completed_at && t.completed_at.slice(0, 10) >= weekStart,
    );
    const openTasks = tasks.filter((t) =>
      ["todo", "in_progress", "blocked"].includes(t.status),
    );

    let baseline = 0, spent = 0, forecast = 0;
    for (const l of (budgetRes.data ?? [])) {
      const amt = Number(l.amount) || 0;
      if (l.kind === "planned") baseline += amt;
      else if (l.kind === "forecast") forecast += amt;
      else spent += amt;
    }

    return {
      week_start: weekStart,
      completed_this_week: completedThisWeek.map((t) => ({
        id: t.id, title: t.title, priority: t.priority, stakeholder: t.linked_stakeholder,
      })),
      open_tasks_count: openTasks.length,
      top_open_tasks: openTasks
        .sort((a, b) => {
          const rank: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
          return (rank[b.priority] ?? 0) - (rank[a.priority] ?? 0);
        })
        .slice(0, 5)
        .map((t) => ({ id: t.id, title: t.title, priority: t.priority, due_at: t.due_at })),
      raid: (raidRes.data ?? []).map((r) => ({
        id: r.id, title: r.title, kind: r.kind, severity: r.severity, status: r.status,
      })),
      change_requests: (crRes.data ?? []).map((c) => ({
        id: c.id, title: c.title, status: c.status,
        cost_impact: c.cost_impact, schedule_impact_days: c.schedule_impact_days,
      })),
      milestones: (milestonesRes.data ?? []).map((g) => ({
        phase: g.phase, status: g.status, updated_at: g.updated_at,
      })),
      budget: { baseline, spent, forecast, eac: spent + forecast, variance: (spent + forecast) - baseline },
      concerns: (commsRes.data ?? []).map((m) => ({
        subject: m.subject, sender_name: m.sender_name, tone: m.tone, created_at: m.created_at,
      })),
    };
  });
/**
 * Read-only evidence for the Project Health (RAG) page.
 * Computes what the workspace evidence *suggests* for each area so the learner
 * can see when their reported rating contradicts reality. It never writes a
 * rating — the reported RAG stays learner-owned (that judgement is assessed).
 */
export const getHealthEvidence = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const today = new Date().toISOString().slice(0, 10);

    const [tasksRes, raidRes, crRes, budgetRes, commsRes, relRes, simRes] = await Promise.all([
      supabase.from("tasks").select("id,status,due_at,priority").eq("user_id", userId),
      supabase.from("raid_items").select("kind,severity,status").eq("user_id", userId)
        .in("status", ["open", "mitigating"]),
      supabase.from("change_requests").select("status,cost_impact,schedule_impact_days").eq("user_id", userId)
        .in("status", ["submitted", "approved"]),
      supabase.from("budget_lines").select("amount,kind").eq("user_id", userId),
      supabase.from("inbox_messages").select("sender_name,tone,read").eq("user_id", userId)
        .in("tone", ["frustrated", "concerned", "urgent"]),
      supabase.from("stakeholder_relationships").select("stakeholder_name,sentiment").eq("user_id", userId),
      supabase.from("simulation_state").select("health,reputation,progress").eq("user_id", userId).maybeSingle(),
    ]);

    const tasks = tasksRes.data ?? [];
    const openTasks = tasks.filter((t: any) => ["todo", "in_progress", "blocked"].includes(t.status));
    const overdue = openTasks.filter((t: any) => t.due_at && t.due_at.slice(0, 10) < today);
    const blocked = openTasks.filter((t: any) => t.status === "blocked");

    const raid = raidRes.data ?? [];
    const openIssues = raid.filter((r: any) => r.kind === "issue");
    const openDeps = raid.filter((r: any) => r.kind === "dependency");
    const highRisks = raid.filter((r: any) => r.kind === "risk" && ["high", "critical"].includes(r.severity));

    const crs = crRes.data ?? [];
    const pendingCrs = crs.filter((c: any) => c.status === "submitted");
    const crDays = crs.reduce((s: number, c: any) => s + (Number(c.schedule_impact_days) || 0), 0);
    const crCost = crs.reduce((s: number, c: any) => s + (Number(c.cost_impact) || 0), 0);

    let baseline = 0, spent = 0, forecast = 0;
    for (const l of (budgetRes.data ?? [])) {
      const amt = Number(l.amount) || 0;
      if (l.kind === "planned") baseline += amt;
      else if (l.kind === "forecast") forecast += amt;
      else spent += amt;
    }
    const eac = spent + forecast;
    const variance = eac - baseline;
    const variancePct = baseline > 0 ? (variance / baseline) * 100 : 0;

    const concerns = commsRes.data ?? [];
    const unreadConcerns = concerns.filter((m: any) => !m.read);
    const rels = relRes.data ?? [];
    const avgSentiment = rels.length
      ? Math.round(rels.reduce((s: number, r: any) => s + (Number(r.sentiment) || 0), 0) / rels.length)
      : null;
    const unhappy = rels.filter((r: any) => Number(r.sentiment) < 40).map((r: any) => r.stakeholder_name);

    type Rag = "green" | "amber" | "red";
    const worst = (a: Rag, b: Rag): Rag =>
      a === "red" || b === "red" ? "red" : a === "amber" || b === "amber" ? "amber" : "green";

    const areas: Record<string, { suggested: Rag; signals: string[] }> = {};

    // Schedule
    {
      const signals: string[] = [];
      let rag: Rag = "green";
      if (overdue.length) { signals.push(`${overdue.length} task(s) past their due date`); rag = worst(rag, overdue.length >= 3 ? "red" : "amber"); }
      if (blocked.length) { signals.push(`${blocked.length} task(s) marked blocked`); rag = worst(rag, "amber"); }
      if (crDays > 0) { signals.push(`Change requests add ${crDays} day(s) of schedule impact`); rag = worst(rag, crDays >= 10 ? "red" : "amber"); }
      if (!signals.length) signals.push("No overdue or blocked work, no schedule impact from changes");
      areas["schedule"] = { suggested: rag, signals };
    }

    // Budget
    {
      const signals: string[] = [];
      let rag: Rag = "green";
      if (baseline === 0) signals.push("No approved baseline captured yet");
      else {
        signals.push(`EAC ${Math.round(eac).toLocaleString()} vs baseline ${Math.round(baseline).toLocaleString()} (${variance >= 0 ? "+" : ""}${variancePct.toFixed(1)}%)`);
        if (variancePct > 10) rag = "red";
        else if (variancePct > 2) rag = "amber";
      }
      if (crCost > 0) { signals.push(`Change requests carry ${Math.round(crCost).toLocaleString()} of cost impact`); rag = worst(rag, "amber"); }
      areas["budget"] = { suggested: rag, signals };
    }

    // Scope
    {
      const signals: string[] = [];
      let rag: Rag = "green";
      if (pendingCrs.length) { signals.push(`${pendingCrs.length} change request(s) awaiting a decision`); rag = worst(rag, pendingCrs.length >= 3 ? "red" : "amber"); }
      if (crs.length) signals.push(`${crs.length} live change request(s) against the agreed scope`);
      if (!signals.length) signals.push("Scope baseline is holding — no live change requests");
      areas["scope"] = { suggested: rag, signals };
    }

    // Quality
    {
      const signals: string[] = [];
      let rag: Rag = "green";
      if (openIssues.length) { signals.push(`${openIssues.length} open issue(s) in the RAID log`); rag = worst(rag, openIssues.length >= 3 ? "red" : "amber"); }
      if (!signals.length) signals.push("No open issues logged against deliverables");
      areas["quality"] = { suggested: rag, signals };
    }

    // Resources
    {
      const signals: string[] = [];
      let rag: Rag = "green";
      if (openDeps.length) { signals.push(`${openDeps.length} unresolved dependency/ies on other people or vendors`); rag = worst(rag, openDeps.length >= 3 ? "red" : "amber"); }
      if (blocked.length) { signals.push(`${blocked.length} task(s) blocked waiting on someone`); rag = worst(rag, "amber"); }
      if (!signals.length) signals.push("No capacity or dependency blockers recorded");
      areas["resources"] = { suggested: rag, signals };
    }

    // Benefits
    {
      const signals: string[] = [];
      let rag: Rag = "green";
      const rep = simRes.data?.reputation ?? null;
      if (rep !== null) {
        signals.push(`Delivery reputation ${rep}/100`);
        if (rep < 45) rag = "red";
        else if (rep < 65) rag = "amber";
      }
      if (variancePct > 10) { signals.push("Cost overrun is eroding the business case"); rag = worst(rag, "amber"); }
      if (!signals.length) signals.push("No evidence yet that expected benefits are at risk");
      areas["benefits"] = { suggested: rag, signals };
    }

    // Overall — worst of the areas, plus stakeholder mood
    {
      const signals: string[] = [];
      let rag: Rag = "green";
      for (const k of ["scope", "schedule", "budget", "resources", "quality", "benefits"]) {
        rag = worst(rag, areas[k]!.suggested);
      }
      if (avgSentiment !== null) {
        signals.push(`Average stakeholder sentiment ${avgSentiment}/100`);
        if (avgSentiment < 40) rag = worst(rag, "red");
        else if (avgSentiment < 60) rag = worst(rag, "amber");
      }
      if (unhappy.length) signals.push(`Unhappy right now: ${unhappy.slice(0, 4).join(", ")}`);
      if (unreadConcerns.length) { signals.push(`${unreadConcerns.length} unread escalation(s) in your inbox`); rag = worst(rag, "amber"); }
      if (highRisks.length) { signals.push(`${highRisks.length} high/critical open risk(s)`); rag = worst(rag, "amber"); }
      if (simRes.data?.health) signals.push(`Simulation engine reads the project as ${simRes.data.health}`);
      if (!signals.length) signals.push("Evidence across all areas looks healthy");
      areas["overall"] = { suggested: rag, signals };
    }

    return {
      generated_at: new Date().toISOString(),
      stakeholder_sentiment: avgSentiment,
      unread_concerns: unreadConcerns.length,
      areas,
    };
  });
