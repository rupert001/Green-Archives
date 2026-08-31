-- Row Level Security (RLS) Policies for The Green Archives

-- 1. USERS TABLE POLICIES
DROP POLICY IF EXISTS "Allow user to insert own profile" ON public.users;
CREATE POLICY "Allow user to insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = account_id);

DROP POLICY IF EXISTS "Allow users to read all profiles" ON public.users;
CREATE POLICY "Allow users to read all profiles" ON public.users
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow user to update own profile" ON public.users;
CREATE POLICY "Allow user to update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = account_id);

-- 2. SUBMISSIONS TABLE POLICIES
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
      AND account_role IN ('coordinator', 'admin', 'staff', 'faculty')
    )
  );

DROP POLICY IF EXISTS "Admins and Coordinators can update submissions" ON public.submissions;
CREATE POLICY "Admins and Coordinators can update submissions" ON public.submissions
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE account_id = auth.uid()
      AND account_role IN ('coordinator', 'admin', 'staff')
    )
  );

-- 3. SUBMISSION FILES POLICIES
DROP POLICY IF EXISTS "Allow access to submission files" ON public.submission_files;
CREATE POLICY "Allow access to submission files" ON public.submission_files
  FOR ALL USING (true);

-- 4. SUBMISSION PANEL POLICIES
DROP POLICY IF EXISTS "Allow access to submission panel" ON public.submission_panel;
CREATE POLICY "Allow access to submission panel" ON public.submission_panel
  FOR ALL USING (true);

-- 5. SUBMISSION TAGS POLICIES
DROP POLICY IF EXISTS "Allow access to submission tags" ON public.submission_tags;
CREATE POLICY "Allow access to submission tags" ON public.submission_tags
  FOR ALL USING (true);

-- 6. REVIEW ACTIONS POLICIES
DROP POLICY IF EXISTS "Allow access to review actions" ON public.review_actions;
CREATE POLICY "Allow access to review actions" ON public.review_actions
  FOR ALL USING (true);
