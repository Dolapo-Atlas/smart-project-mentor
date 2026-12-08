import { Body, Container, Head, Heading, Html, Preview, Text, Link } from "@react-email/components";
import type { TemplateEntry } from "./registry";

function WalkthroughRegistration({ name, email, role, question }: { name?: string; email?: string; role?: string; question?: string }) {
  return <Html lang="en"><Head /><Preview>New registration for the January Atlas walkthrough</Preview>
    <Body style={{ backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" }}>
      <Container style={{ padding: "32px 24px", maxWidth: "560px" }}>
        <Heading style={{ color: "#14243a" }}>Atlas walkthrough registration</Heading>
        <Text>A learner has registered interest in the January 2027 live walkthrough. The date and joining details are still to be confirmed.</Text>
        <Text><strong>Name:</strong> {name || "—"}</Text>
        <Text><strong>Email:</strong> {email || "—"}</Text>
        <Text><strong>Role / goal:</strong> {role || "—"}</Text>
        <Text><strong>Question:</strong> {question || "None supplied"}</Text>
        <Text>They agreed to receive information about this walkthrough only, not general marketing.</Text>
        <Link href="https://atlassim.co/admin/walkthrough">View registrations in Atlas</Link>
      </Container>
    </Body></Html>;
}

export const template = {
  component: WalkthroughRegistration,
  subject: "New Atlas walkthrough registration",
  displayName: "Walkthrough registration — owner notification",
  to: "rasaqdolapo@gmail.com",
  previewData: { name: "Example learner", email: "learner@example.com", role: "Aspiring project manager" },
} satisfies TemplateEntry;