CREATE TABLE public.compliance_audits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  share_token text NOT NULL UNIQUE,
  clinic_name text NOT NULL,
  contact_name text NOT NULL,
  email text NOT NULL,
  phone text,
  website_url text NOT NULL,
  business_type text NOT NULL,
  status text NOT NULL DEFAULT 'queued',
  stage text NOT NULL DEFAULT 'Waiting to start',
  score integer,
  summary text,
  findings jsonb NOT NULL DEFAULT '[]'::jsonb,
  strengths jsonb NOT NULL DEFAULT '[]'::jsonb,
  next_steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  pages_scanned jsonb NOT NULL DEFAULT '[]'::jsonb,
  tracking jsonb NOT NULL DEFAULT '[]'::jsonb,
  error text,
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

GRANT ALL ON public.compliance_audits TO service_role;

ALTER TABLE public.compliance_audits ENABLE ROW LEVEL SECURITY;

-- No anon/authenticated policies: reports are only read and written by the
-- server using the unguessable share token.

CREATE INDEX compliance_audits_created_at_idx ON public.compliance_audits (created_at DESC);