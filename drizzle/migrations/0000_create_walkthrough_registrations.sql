CREATE TABLE public.walkthrough_registrations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 event_key text NOT NULL DEFAULT 'january-2027-walkthrough' CHECK (event_key = 'january-2027-walkthrough'),
 name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
 email text NOT NULL CHECK (char_length(email) <= 254 AND email = lower(email)),
 role text NOT NULL CHECK (char_length(role) BETWEEN 1 AND 100),
 question text NOT NULL DEFAULT '' CHECK (char_length(question) <= 1000),
 event_contact_consent boolean NOT NULL CHECK (event_contact_consent),
 consent_version text NOT NULL DEFAULT 'walkthrough-event-v1',
 utm_source text CHECK (char_length(utm_source) <= 120),
 utm_medium text CHECK (char_length(utm_medium) <= 120),
 utm_campaign text CHECK (char_length(utm_campaign) <= 120),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(event_key,email)
);
GRANT SELECT ON public.walkthrough_registrations TO authenticated;
GRANT ALL ON public.walkthrough_registrations TO service_role;
ALTER TABLE public.walkthrough_registrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Atlas admins can view walkthrough registrations" ON public.walkthrough_registrations FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX walkthrough_registrations_created_at_idx ON public.walkthrough_registrations(created_at DESC);