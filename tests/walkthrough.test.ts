import { describe, expect, it } from "bun:test";
import { walkthroughSchema } from "../src/lib/walkthrough.shared";

const registration = { name: "Example learner", email: "learner@example.com", role: "Project officer", event_contact_consent: true };
describe("walkthrough registration safeguards", () => {
  it("requires explicit event-contact permission", () => {
    expect(walkthroughSchema.safeParse({ ...registration, event_contact_consent: false }).success).toBe(false);
  });
  it("normalises emails so repeated registrations share one event/email key", () => {
    expect(walkthroughSchema.parse({ ...registration, email: " Learner@Example.com " }).email).toBe("learner@example.com");
  });
  it("rejects invalid addresses and overlong questions", () => {
    expect(walkthroughSchema.safeParse({ ...registration, email: "not-an-email" }).success).toBe(false);
    expect(walkthroughSchema.safeParse({ ...registration, question: "x".repeat(1001) }).success).toBe(false);
  });
  it("rejects filled bot traps", () => {
    expect(walkthroughSchema.safeParse({ ...registration, website: "spam" }).success).toBe(false);
  });
});