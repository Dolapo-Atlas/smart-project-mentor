import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { submitPartnershipEnquiry } from "@/lib/partnerships.functions";
import {
  LEARNER_ESTIMATES,
  ORGANISATION_TYPES,
  PARTNERSHIP_INTERESTS,
  partnershipEnquirySchema,
} from "@/lib/partnerships.shared";
import { readCampaign } from "@/lib/landing-analytics";

const SOURCE_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

function Choice({
  id, label, placeholder, options, value, onChange,
}: {
  id: string; label: string; placeholder: string; options: readonly string[]; value: string; onChange: (value: string) => void;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} className="mt-2 h-12 w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>{option}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function EnquiryForm({ interest, onInterestChange }: { interest: string; onInterestChange: (value: string) => void }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [organisationType, setOrganisationType] = useState("");
  const [learners, setLearners] = useState("");
  const openedAt = useRef(0);
  useEffect(() => {
    openedAt.current = Date.now();
    setReady(true);
  }, []);

  const send = useServerFn(submitPartnershipEnquiry);
  const queryClient = useQueryClient();
  const enquiry = useMutation({
    mutationFn: send,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-partnerships"] }),
  });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams(window.location.search);
    const saved = readCampaign();
    const source = Object.fromEntries(
      SOURCE_KEYS.flatMap((key) => {
        const value = params.get(key) || saved[key];
        return value ? [[key, value.slice(0, 120)]] : [];
      }),
    );
    const parsed = partnershipEnquirySchema.safeParse({
      full_name: form.get("full_name"),
      work_email: form.get("work_email"),
      organisation: form.get("organisation"),
      job_title: form.get("job_title"),
      country: form.get("country"),
      message: form.get("message"),
      website: form.get("website"),
      organisation_type: organisationType,
      learner_estimate: learners,
      partnership_interest: interest,
      elapsed_ms: Date.now() - openedAt.current,
      ...source,
      ...(document.referrer ? { referrer: document.referrer.slice(0, 300) } : {}),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details");
      return;
    }
    enquiry.mutate({ data: parsed.data });
  }

  if (enquiry.isSuccess) {
    return (
      <div role="status" className="py-6">
        <div className="mb-6 grid h-12 w-12 place-items-center rounded-full bg-surface-green text-surface-green-accent">
          <Check aria-hidden="true" />
        </div>
        <h3 className="font-display text-2xl font-semibold">Thank you. Your enquiry is with us.</h3>
        <p className="mt-4 leading-relaxed text-muted-foreground">
          We’ve sent an acknowledgement to your work email, and a member of the Atlas team will be in touch to arrange
          an introductory conversation.
        </p>
        <p className="mt-4 text-sm text-muted-foreground">
          Anything to add? Write to <a href="mailto:hello@atlassim.co" className="underline">hello@atlassim.co</a>.
        </p>
      </div>
    );
  }

  const optional = <span className="font-normal text-muted-foreground">(optional)</span>;
  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="enquiry-name">Full name</Label>
          <Input id="enquiry-name" name="full_name" autoComplete="name" required maxLength={100} className="mt-2 h-12" />
        </div>
        <div>
          <Label htmlFor="enquiry-email">Work email</Label>
          <Input id="enquiry-email" name="work_email" type="email" autoComplete="email" required maxLength={254} className="mt-2 h-12" />
        </div>
        <div>
          <Label htmlFor="enquiry-organisation">Organisation name</Label>
          <Input id="enquiry-organisation" name="organisation" autoComplete="organization" required maxLength={150} className="mt-2 h-12" />
        </div>
        <div>
          <Label htmlFor="enquiry-title">Job title {optional}</Label>
          <Input id="enquiry-title" name="job_title" autoComplete="organization-title" maxLength={120} className="mt-2 h-12" />
        </div>
        <div>
          <Label htmlFor="enquiry-country">Country {optional}</Label>
          <Input id="enquiry-country" name="country" autoComplete="country-name" maxLength={80} className="mt-2 h-12" />
        </div>
        <Choice id="enquiry-type" label="Organisation type (optional)" placeholder="Select a type" options={ORGANISATION_TYPES} value={organisationType} onChange={setOrganisationType} />
        <Choice id="enquiry-learners" label="Estimated number of learners (optional)" placeholder="Select a range" options={LEARNER_ESTIMATES} value={learners} onChange={setLearners} />
        <Choice id="enquiry-interest" label="Partnership interest (optional)" placeholder="Select an interest" options={PARTNERSHIP_INTERESTS} value={interest} onChange={onInterestChange} />
      </div>
      <div>
        <Label htmlFor="enquiry-message">Message {optional}</Label>
        <Textarea id="enquiry-message" name="message" maxLength={2000} rows={4} className="mt-2" placeholder="Tell us about your learners and what you’d like to achieve." />
      </div>
      <div className="hidden" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Atlas uses these details to respond to your enquiry and to manage the conversation that follows. Submitting
        this form does not add you to a marketing list. Read our <Link to="/privacy" className="underline">Privacy Policy</Link>.
      </p>
      {(error || enquiry.isError) && (
        <p role="alert" className="text-sm text-destructive">
          {error || "We couldn’t send your enquiry. Please try again or email hello@atlassim.co."}
        </p>
      )}
      <Button type="submit" disabled={!ready || enquiry.isPending} className="h-12 w-full bg-accent-orange text-accent-orange-foreground hover:bg-accent-orange/90 sm:w-auto sm:px-8">
        {enquiry.isPending ? (
          <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending your enquiry…</>
        ) : (
          <>Request a Conversation <ArrowRight className="h-4 w-4" aria-hidden="true" /></>
        )}
      </Button>
    </form>
  );
}
