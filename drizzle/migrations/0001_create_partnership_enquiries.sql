CREATE TABLE public.partnership_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(full_name) BETWEEN 1 AND 100),
  work_email text NOT NULL CHECK (char_length(work_email) <= 254 AND work_email = lower(work_email)),
  organisation text NOT NULL CHECK (char_length(organisation) BETWEEN 1 AND 150),
  job_title text NOT NULL DEFAULT '' CHECK (char_length(job_title) <= 120),
  country text NOT NULL DEFAULT '' CHECK (char_length(country) <= 80),
  organisation_type text NOT NULL DEFAULT '' CHECK (char_length(organisation_type) <= 80),
  learner_estimate text NOT NULL DEFAULT '' CHECK (char_length(learner_estimate) <= 40),
  partnership_interest text NOT NULL DEFAULT '' CHECK (char_length(partnership_interest) <= 80),
  message text NOT NULL DEFAULT '' CHECK (char_length(message) <= 2000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','demo_scheduled','pilot_discussion','converted','closed')),
  utm_source text CHECK (char_length(utm_source) <= 120),
  utm_medium text CHECK (char_length(utm_medium) <= 120),
  utm_campaign text CHECK (char_length(utm_campaign) <= 120),
  utm_content text CHECK (char_length(utm_content) <= 120),
  utm_term text CHECK (char_length(utm_term) <= 120),
  referrer text CHECK (char_length(referrer) <= 300),
  privacy_notice_version text NOT NULL DEFAULT 'partnership-enquiry-v1',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.partnership_enquiries TO authenticated;
GRANT UPDATE (status, updated_at) ON public.partnership_enquiries TO authenticated;
GRANT ALL ON public.partnership_enquiries TO service_role;
ALTER TABLE public.partnership_enquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Atlas admins can view partnership enquiries" ON public.partnership_enquiries
  FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Atlas admins can update partnership enquiry status" ON public.partnership_enquiries
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX partnership_enquiries_created_at_idx ON public.partnership_enquiries (created_at DESC);
CREATE INDEX partnership_enquiries_status_idx ON public.partnership_enquiries (status);
CREATE INDEX partnership_enquiries_email_created_idx ON public.partnership_enquiries (work_email, created_at DESC);

CREATE TABLE public.partnership_brochure (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  storage_path text NOT NULL CHECK (char_length(storage_path) <= 200),
  file_name text NOT NULL CHECK (char_length(file_name) <= 200),
  size_bytes integer NOT NULL CHECK (size_bytes > 0),
  uploaded_by uuid,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.partnership_brochure TO anon, authenticated;
GRANT ALL ON public.partnership_brochure TO service_role;
ALTER TABLE public.partnership_brochure ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can see the current partnership brochure" ON public.partnership_brochure
  FOR SELECT TO anon, authenticated USING (true);