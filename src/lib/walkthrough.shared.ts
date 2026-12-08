import { z } from "zod";

export const WALKTHROUGH_EVENT = "january-2027-walkthrough";
export const walkthroughSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(254).transform((value) => value.toLowerCase()),
  role: z.string().trim().min(1, "Enter your role or career goal").max(100),
  question: z.string().trim().max(1000).default(""),
  event_contact_consent: z.literal(true, { error: "Please agree to receive details about this walkthrough" }),
  website: z.string().max(0, "Unable to register").default(""),
  utm_source: z.string().trim().max(120).optional(),
  utm_medium: z.string().trim().max(120).optional(),
  utm_campaign: z.string().trim().max(120).optional(),
});