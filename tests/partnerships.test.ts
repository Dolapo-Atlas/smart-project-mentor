import { describe, expect, it } from "bun:test";
import {
  BROCHURE_MAX_BYTES,
  ENQUIRY_STATUSES,
  MIN_FILL_MS,
  brochureProblem,
  isLikelyBot,
  partnershipEnquirySchema,
} from "../src/lib/partnerships.shared";

const essential = { full_name: "Example Enquirer", work_email: "lead@example.ac.uk", organisation: "Example Business School" };
const pdfBytes = new TextEncoder().encode("%PDF-1.7 example");

describe("partnership enquiry rules", () => {
  it("only makes the essential contact fields mandatory", () => {
    expect(partnershipEnquirySchema.safeParse(essential).success).toBe(true);
    for (const field of ["full_name", "work_email", "organisation"] as const) {
      expect(partnershipEnquirySchema.safeParse({ ...essential, [field]: "" }).success).toBe(false);
    }
  });
  it("rejects invalid emails, unknown dropdown values and overlong messages", () => {
    expect(partnershipEnquirySchema.safeParse({ ...essential, work_email: "not-an-email" }).success).toBe(false);
    expect(partnershipEnquirySchema.safeParse({ ...essential, organisation_type: "Something else" }).success).toBe(false);
    expect(partnershipEnquirySchema.safeParse({ ...essential, message: "x".repeat(2001) }).success).toBe(false);
  });
  it("normalises the work email", () => {
    expect(partnershipEnquirySchema.parse({ ...essential, work_email: " Lead@Example.ac.uk " }).work_email).toBe("lead@example.ac.uk");
  });
  it("treats a filled hidden field or an instant submission as automated", () => {
    expect(isLikelyBot({ website: "spam.example", elapsed_ms: 60_000 })).toBe(true);
    expect(isLikelyBot({ website: "", elapsed_ms: MIN_FILL_MS - 1 })).toBe(true);
    expect(isLikelyBot({ website: "", elapsed_ms: MIN_FILL_MS })).toBe(false);
  });
  it("offers exactly the six pipeline stages", () => {
    expect(ENQUIRY_STATUSES.map((s) => s.label)).toEqual([
      "New", "Contacted", "Demo Scheduled", "Pilot Discussion", "Converted", "Closed",
    ]);
  });
});

describe("partnership brochure rules", () => {
  it("accepts a real PDF within the size limit", () => {
    expect(brochureProblem({ type: "application/pdf", size: pdfBytes.length }, pdfBytes)).toBeNull();
  });
  it("rejects files that are not PDFs, even when labelled as one", () => {
    const notPdf = new TextEncoder().encode("<html>not a pdf</html>");
    expect(brochureProblem({ type: "application/pdf", size: notPdf.length }, notPdf)).not.toBeNull();
    expect(brochureProblem({ type: "image/png", size: pdfBytes.length }, pdfBytes)).not.toBeNull();
  });
  it("rejects empty and oversized files", () => {
    expect(brochureProblem({ type: "application/pdf", size: 0 }, pdfBytes)).not.toBeNull();
    expect(brochureProblem({ type: "application/pdf", size: BROCHURE_MAX_BYTES + 1 }, pdfBytes)).not.toBeNull();
  });
});
