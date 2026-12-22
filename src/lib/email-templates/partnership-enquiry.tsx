import { Body, Container, Head, Heading, Html, Link, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";

interface Props {
  full_name?: string;
  work_email?: string;
  organisation?: string;
  job_title?: string;
  country?: string;
  organisation_type?: string;
  learner_estimate?: string;
  partnership_interest?: string;
  message?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

function PartnershipEnquiry(props: Props) {
  const rows: Array<[string, string | undefined]> = [
    ["Name", props.full_name],
    ["Work email", props.work_email],
    ["Organisation", props.organisation],
    ["Job title", props.job_title],
    ["Country", props.country],
    ["Organisation type", props.organisation_type],
    ["Estimated learners", props.learner_estimate],
    ["Interest", props.partnership_interest],
  ];
  const source = [props.utm_source, props.utm_medium, props.utm_campaign].filter(Boolean).join(" / ");
  return (
    <Html lang="en">
      <Head />
      <Preview>New partnership enquiry from {props.organisation || "an organisation"}</Preview>
      <Body style={{ backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ padding: "32px 24px", maxWidth: "560px" }}>
          <Heading style={{ color: "#14243a", fontSize: "22px" }}>New partnership enquiry</Heading>
          {rows.map(([label, value]) => (
            <Text key={label} style={{ margin: "6px 0", color: "#1f2937" }}>
              <strong>{label}:</strong> {value || "—"}
            </Text>
          ))}
          <Text style={{ margin: "16px 0 6px", color: "#1f2937" }}>
            <strong>Message</strong>
          </Text>
          <Text style={{ margin: "0", color: "#1f2937", whiteSpace: "pre-wrap" }}>{props.message || "None supplied"}</Text>
          <Text style={{ margin: "16px 0", color: "#6b7280", fontSize: "13px" }}>Source: {source || "Unattributed"}</Text>
          <Text style={{ color: "#6b7280", fontSize: "13px" }}>Reply to this email to answer the enquirer directly.</Text>
          <Link href="https://atlassim.co/admin/partnerships">Open the partnerships pipeline</Link>
        </Container>
      </Body>
    </Html>
  );
}

export const template = {
  component: PartnershipEnquiry,
  subject: (data: Record<string, any>) => `New partnership enquiry — ${data["organisation"] || "Atlas"}`,
  displayName: "Partnership enquiry — team notification",
  to: "hello@atlassim.co",
  previewData: {
    full_name: "Example Enquirer",
    work_email: "enquirer@example.ac.uk",
    organisation: "Example Business School",
    job_title: "Programme Director",
    country: "United Kingdom",
    organisation_type: "University or business school",
    learner_estimate: "26–100",
    partnership_interest: "Cohort simulation pilot",
    message: "We would like to explore a pilot for our MSc cohort.",
  },
} satisfies TemplateEntry;
