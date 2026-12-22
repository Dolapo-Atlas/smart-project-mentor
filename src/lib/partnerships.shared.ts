import { z } from "zod";

export const ORGANISATION_TYPES = [
  "University or business school",
  "Training provider",
  "Professional or certification body",
  "Apprenticeship or employability organisation",
  "Employer or L&D team",
  "Other",
] as const;

export const LEARNER_ESTIMATES = [
  "Up to 25",
  "26–100",
  "101–500",
  "501–1,000",
  "More than 1,000",
  "Not sure yet",
] as const;

export const PARTNERSHIP_INTERESTS = [
  "Request a demo",
  "Cohort simulation pilot",
  "Curriculum integration",
  "Institutional licensing",
  "Corporate learning and development",
  "Not sure yet",
] as const;

export const ENQUIRY_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "demo_scheduled", label: "Demo Scheduled" },
  { value: "pilot_discussion", label: "Pilot Discussion" },
  { value: "converted", label: "Converted" },
  { value: "closed", label: "Closed" },
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number]["value"];
export const ENQUIRY_STATUS_VALUES = ENQUIRY_STATUSES.map((s) => s.value) as [EnquiryStatus, ...EnquiryStatus[]];

export function statusLabel(value: string): string {
  return ENQUIRY_STATUSES.find((s) => s.value === value)?.label ?? value;
}

/** A person cannot read the form and fill three fields faster than this. */
export const MIN_FILL_MS = 2500;
export const BROCHURE_MAX_BYTES = 15 * 1024 * 1024;
export const BROCHURE_DOWNLOAD_PATH = "/api/public/partnership-brochure";

const optionalChoice = <T extends readonly [string, ...string[]]>(values: T) =>
  z.union([z.enum(values), z.literal("")]).default("");
const source = z.string().trim().max(120).optional();

export const partnershipEnquirySchema = z.object({
  full_name: z.string().trim().min(1, "Enter your full name").max(100),
  work_email: z
    .string()
    .trim()
    .email("Enter a valid work email address")
    .max(254)
    .transform((value) => value.toLowerCase()),
  organisation: z.string().trim().min(1, "Enter your organisation name").max(150),
  job_title: z.string().trim().max(120).default(""),
  country: z.string().trim().max(80).default(""),
  organisation_type: optionalChoice(ORGANISATION_TYPES),
  learner_estimate: optionalChoice(LEARNER_ESTIMATES),
  partnership_interest: optionalChoice(PARTNERSHIP_INTERESTS),
  message: z.string().trim().max(2000, "Keep your message under 2,000 characters").default(""),
  // Spam signals: a field people never see, and how long the form was open.
  website: z.string().max(200).default(""),
  elapsed_ms: z.number().int().min(0).max(86_400_000).default(0),
  utm_source: source,
  utm_medium: source,
  utm_campaign: source,
  utm_content: source,
  utm_term: source,
  referrer: z.string().trim().max(300).optional(),
});

export type PartnershipEnquiryInput = z.infer<typeof partnershipEnquirySchema>;

/** Automated submissions are accepted silently and never stored or emailed. */
export function isLikelyBot(input: Pick<PartnershipEnquiryInput, "website" | "elapsed_ms">): boolean {
  return input.website.length > 0 || input.elapsed_ms < MIN_FILL_MS;
}

/** A brochure is only accepted when it is a real PDF within the size limit. */
export function brochureProblem(file: { type: string; size: number }, firstBytes: Uint8Array): string | null {
  if (file.size <= 0) return "The file is empty.";
  if (file.size > BROCHURE_MAX_BYTES) return "The brochure must be 15 MB or smaller.";
  const header = String.fromCharCode(...firstBytes.slice(0, 5));
  if (file.type !== "application/pdf" || header !== "%PDF-") return "Upload a PDF file.";
  return null;
}
