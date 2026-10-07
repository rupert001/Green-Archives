-- ==============================================================================
-- THE GREEN ARCHIVES — Complete Database Schema & Migration Script
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ------------------------------------------------------------------------------
-- 1. ENUM TYPES & SAFE IN-PLACE MIGRATIONS
-- ------------------------------------------------------------------------------

-- User Roles
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('student', 'coordinator', 'admin', 'assistant', 'staff', 'faculty');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'assistant';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'staff';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'faculty';

-- Academic Departments
DO $$ BEGIN
  CREATE TYPE public.department_type AS ENUM ('IT', 'CT', 'ST');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Release Types
DO $$ BEGIN
  CREATE TYPE public.release_type_enum AS ENUM ('immediate', 'embargoed', 'storage_only');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Embargo Durations
DO $$ BEGIN
  CREATE TYPE public.embargo_span_enum AS ENUM ('none', '1yr', '2yr', '3yr');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Review States
DO $$ BEGIN
  CREATE TYPE public.review_state_enum AS ENUM ('draft', 'active', 'rejected', 'approved', 'published');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- File Kinds
DO $$ BEGIN
  CREATE TYPE public.file_kind_enum AS ENUM ('manuscript', 'approval', 'consent', 'poster', 'watermarked', 'chapter');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Panel Roles
DO $$ BEGIN
  CREATE TYPE public.panel_role_enum AS ENUM ('adviser', 'chair', 'member', 'coordinator', 'dept_head');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Tag Categories
DO $$ BEGIN
  CREATE TYPE public.tag_category_enum AS ENUM ('domain', 'keyword', 'tool');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Review Stages
DO $$ BEGIN
  CREATE TYPE public.review_stage_enum AS ENUM ('validation', 'compliance', 'scope');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Review Decision Types
DO $$ BEGIN
  CREATE TYPE public.decision_type_enum AS ENUM ('pass', 'fail', 'accept', 'reject');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Research Disciplines (8 Academic Disciplines)
DO $$ BEGIN
  CREATE TYPE public.discipline_enum AS ENUM (
    'Artificial Intelligence and Robotics',
    'Information and Network Security',
    'Databases and Information Systems',
    'Visual Graphics and User Interface',
    'Numerical Analysis and Computation',
    'Systems and Network Architecture',
    'Software Design and Code Compilers',
    'Theoretical Models and Algorithms'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- In-place rename for databases that already have legacy discipline labels with commas
DO $$ BEGIN
  ALTER TYPE public.discipline_enum RENAME VALUE 'Artificial Intelligence, Robotics' TO 'Artificial Intelligence and Robotics';
EXCEPTION
  WHEN undefined_object THEN null;
  WHEN invalid_parameter_value THEN null;
END $$;

DO $$ BEGIN
  ALTER TYPE public.discipline_enum RENAME VALUE 'Information, Network Security' TO 'Information and Network Security';
EXCEPTION
  WHEN undefined_object THEN null;
  WHEN invalid_parameter_value THEN null;
END $$;

DO $$ BEGIN
  ALTER TYPE public.discipline_enum RENAME VALUE 'Databases, Information Systems' TO 'Databases and Information Systems';
EXCEPTION
  WHEN undefined_object THEN null;
  WHEN invalid_parameter_value THEN null;
END $$;

DO $$ BEGIN
  ALTER TYPE public.discipline_enum RENAME VALUE 'Visual Graphics, User Interface' TO 'Visual Graphics and User Interface';
EXCEPTION
  WHEN undefined_object THEN null;
  WHEN invalid_parameter_value THEN null;
END $$;

DO $$ BEGIN
  ALTER TYPE public.discipline_enum RENAME VALUE 'Numerical Analysis, Computation' TO 'Numerical Analysis and Computation';
EXCEPTION
  WHEN undefined_object THEN null;
  WHEN invalid_parameter_value THEN null;
END $$;

DO $$ BEGIN
  ALTER TYPE public.discipline_enum RENAME VALUE 'Systems, Network Architecture' TO 'Systems and Network Architecture';
EXCEPTION
  WHEN undefined_object THEN null;
  WHEN invalid_parameter_value THEN null;
END $$;

DO $$ BEGIN
  ALTER TYPE public.discipline_enum RENAME VALUE 'Software Design, Code Compilers' TO 'Software Design and Code Compilers';
EXCEPTION
  WHEN undefined_object THEN null;
  WHEN invalid_parameter_value THEN null;
END $$;

DO $$ BEGIN
  ALTER TYPE public.discipline_enum RENAME VALUE 'Theoretical Models, Algorithms' TO 'Theoretical Models and Algorithms';
EXCEPTION
  WHEN undefined_object THEN null;
  WHEN invalid_parameter_value THEN null;
END $$;

-- AdRIC Laboratories (10 Research Labs)
DO $$ BEGIN
  CREATE TYPE public.adric_lab_enum AS ENUM (
    'BIOL',
    'CAR',
    'CITE4D',
    'CeLT',
    'CeHCI',
    'CNIS',
    'CIVI',
    'GAME',
    'HXIL',
    'TE3D'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Collection Series (Institutional Theses & Dissertations)
DO $$ BEGIN
  CREATE TYPE public.collection_series_enum AS ENUM (
    'ETDB', -- Bachelor's Theses
    'ETDM', -- Master's Theses
    'ETDD'  -- PhD Dissertations
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ------------------------------------------------------------------------------
-- 2. TABLES DEFINITION & COLUMN MIGRATIONS
-- ------------------------------------------------------------------------------

-- Users Table
CREATE TABLE IF NOT EXISTS public.users (
    account_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email_address TEXT NOT NULL UNIQUE,
    account_role public.user_role NOT NULL DEFAULT 'student',
    home_dept public.department_type DEFAULT NULL,
    created_on TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Submissions Table
CREATE TABLE IF NOT EXISTS public.submissions (
    submission_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.users(account_id) ON DELETE RESTRICT,
    work_title TEXT NOT NULL,
    abstract_text TEXT NOT NULL,
    discipline public.discipline_enum NOT NULL,
    adric_lab public.adric_lab_enum DEFAULT NULL,
    collection_series public.collection_series_enum NOT NULL DEFAULT 'ETDB',
    degree_name TEXT NOT NULL,
    release_type public.release_type_enum NOT NULL DEFAULT 'immediate',
    embargo_span public.embargo_span_enum NOT NULL DEFAULT 'none',
    ip_covered BOOLEAN NOT NULL DEFAULT FALSE,
    review_state public.review_state_enum NOT NULL DEFAULT 'draft',
    created_on TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_on TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure newly added columns exist if public.submissions already existed
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS adric_lab public.adric_lab_enum DEFAULT NULL;
ALTER TABLE public.submissions ADD COLUMN IF NOT EXISTS collection_series public.collection_series_enum DEFAULT 'ETDB';

-- Submission Files Table
CREATE TABLE IF NOT EXISTS public.submission_files (
    file_record UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL REFERENCES public.submissions(submission_id) ON DELETE CASCADE,
    file_kind public.file_kind_enum NOT NULL,
    storage_key TEXT NOT NULL,
    file_bytes BIGINT NOT NULL,
    chapter_num INT,
    start_page INT,
    close_page INT,
    uploaded_by UUID NOT NULL REFERENCES public.users(account_id) ON DELETE RESTRICT,
    uploaded_on TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Submission Panel Table
CREATE TABLE IF NOT EXISTS public.submission_panel (
    panel_record UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL REFERENCES public.submissions(submission_id) ON DELETE CASCADE,
    panelist_id UUID NOT NULL REFERENCES public.users(account_id) ON DELETE RESTRICT,
    panel_role public.panel_role_enum NOT NULL,
    name_public BOOLEAN NOT NULL DEFAULT TRUE
);

-- Submission Tags Table
CREATE TABLE IF NOT EXISTS public.submission_tags (
    tag_record UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL REFERENCES public.submissions(submission_id) ON DELETE CASCADE,
    tag_category public.tag_category_enum NOT NULL,
    tag_value TEXT NOT NULL
);

-- Review Actions Table
CREATE TABLE IF NOT EXISTS public.review_actions (
    action_record UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL REFERENCES public.submissions(submission_id) ON DELETE CASCADE,
    reviewer_id UUID REFERENCES public.users(account_id) ON DELETE SET NULL,
    review_stage public.review_stage_enum NOT NULL,
    decision_type public.decision_type_enum NOT NULL,
    review_notes TEXT,
    created_on TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submission_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submission_panel ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submission_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_actions ENABLE ROW LEVEL SECURITY;

-- Users Table Policies
DROP POLICY IF EXISTS "Allow user to insert own profile" ON public.users;
CREATE POLICY "Allow user to insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = account_id);

DROP POLICY IF EXISTS "Allow users to read all profiles" ON public.users;
CREATE POLICY "Allow users to read all profiles" ON public.users
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow user to update own profile" ON public.users;
CREATE POLICY "Allow user to update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = account_id);

-- Submissions Table Policies
DROP POLICY IF EXISTS "Public can view published submissions" ON public.submissions;
CREATE POLICY "Public can view published submissions" ON public.submissions
  FOR SELECT USING (review_state = 'published');

DROP POLICY IF EXISTS "Students can view and manage their own submissions" ON public.submissions;
CREATE POLICY "Students can view and manage their own submissions" ON public.submissions
  FOR ALL USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "Staff and Evaluators can view all submissions" ON public.submissions;
CREATE POLICY "Staff and Evaluators can view all submissions" ON public.submissions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE account_id = auth.uid()
      AND account_role::text IN ('coordinator', 'admin', 'assistant', 'staff', 'faculty')
    )
  );

DROP POLICY IF EXISTS "Admins and Coordinators can update submissions" ON public.submissions;
CREATE POLICY "Admins and Coordinators can update submissions" ON public.submissions
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE account_id = auth.uid()
      AND account_role::text IN ('coordinator', 'admin', 'assistant', 'staff')
    )
  );

-- Submission Files Policies
DROP POLICY IF EXISTS "Allow access to submission files" ON public.submission_files;
CREATE POLICY "Allow access to submission files" ON public.submission_files
  FOR ALL USING (true);

-- Submission Panel Policies
DROP POLICY IF EXISTS "Allow access to submission panel" ON public.submission_panel;
CREATE POLICY "Allow access to submission panel" ON public.submission_panel
  FOR ALL USING (true);

-- Submission Tags Policies
DROP POLICY IF EXISTS "Allow access to submission tags" ON public.submission_tags;
CREATE POLICY "Allow access to submission tags" ON public.submission_tags
  FOR ALL USING (true);

-- Review Actions Policies
DROP POLICY IF EXISTS "Allow access to review actions" ON public.review_actions;
CREATE POLICY "Allow access to review actions" ON public.review_actions
  FOR ALL USING (true);
