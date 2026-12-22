import { Body, Container, Head, Heading, Html, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";

// Fixed wording only. This goes to an address typed into a public form, so it
// must never carry anything the visitor wrote.
function PartnershipAcknowledgement() {
  const text = { color: "#1f2937", fontSize: "15px", lineHeight: "24px" };
  return (
    <Html lang="en">
      <Head />
      <Preview>We’ve received your partnership enquiry</Preview>
      <Body style={{ backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" }}>
        <Container style={{ padding: "32px 24px", maxWidth: "560px" }}>
          <Text style={{ color: "#14243a", fontWeight: 700, letterSpacing: "2px", fontSize: "13px" }}>ATLAS</Text>
          <Heading style={{ color: "#14243a", fontSize: "22px" }}>Thank you for your partnership enquiry</Heading>
          <Text style={text}>
            We’ve received your enquiry about partnering with Atlas, and a member of the team will be in touch to
            arrange an introductory conversation.
          </Text>
          <Text style={text}>
            If you’d like to add anything in the meantime, reply to this email or write to hello@atlassim.co.
          </Text>
          <Text style={text}>
            The Atlas team
            <br />
            Atlassim Technologies Limited
          </Text>
          <Text style={{ color: "#6b7280", fontSize: "12px", lineHeight: "18px" }}>
            You’re receiving this because this address was entered on the partnership enquiry form at atlassim.co. If
            that wasn’t you, you can ignore this email.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export const template = {
  component: PartnershipAcknowledgement,
  subject: "We’ve received your Atlas partnership enquiry",
  displayName: "Partnership enquiry — acknowledgement",
  previewData: {},
} satisfies TemplateEntry;
