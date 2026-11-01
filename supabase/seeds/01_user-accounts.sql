-- ==============================================================================
-- THE GREEN ARCHIVES — Institutional Test Accounts Seed Script
-- Default Password for all accounts: dlsu12345
-- ==============================================================================

-- Allow college-wide roles (assistants, admins) to have NULL home_dept
ALTER TABLE public.users ALTER COLUMN home_dept DROP NOT NULL;

-- Enable pgcrypto for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
  v_student_st_id UUID := '11111111-1111-1111-1111-111111111111';
  v_student_it_id UUID := '22222222-2222-2222-2222-222222222222';
  v_student_ct_id UUID := '33333333-3333-3333-3333-333333333333';
  v_coord_st_id   UUID := '44444444-4444-4444-4444-444444444444';
  v_coord_it_id   UUID := '55555555-5555-5555-5555-555555555555';
  v_coord_ct_id   UUID := '66666666-6666-6666-6666-666666666666';
  v_assistant_id  UUID := '77777777-7777-7777-7777-777777777777';
  v_admin_id      UUID := '88888888-8888-8888-8888-888888888888';
  v_encrypted_pw  TEXT := crypt('dlsu12345', gen_salt('bf'));
BEGIN

  -- 1. Student ST Account
  INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
  VALUES (v_student_st_id, '00000000-0000-0000-0000-000000000000', 'student.st@dlsu.edu.ph', v_encrypted_pw, NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Student ST Author"}', NOW(), NOW(), 'authenticated', 'authenticated')
  ON CONFLICT (id) DO UPDATE SET encrypted_password = v_encrypted_pw;

  INSERT INTO public.users (account_id, full_name, email_address, account_role, home_dept)
  VALUES (v_student_st_id, 'Student ST Author', 'student.st@dlsu.edu.ph', 'student', 'ST')
  ON CONFLICT (account_id) DO UPDATE SET account_role = 'student', home_dept = 'ST';

  -- 2. Student IT Account
  INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
  VALUES (v_student_it_id, '00000000-0000-0000-0000-000000000000', 'student.it@dlsu.edu.ph', v_encrypted_pw, NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Student IT Author"}', NOW(), NOW(), 'authenticated', 'authenticated')
  ON CONFLICT (id) DO UPDATE SET encrypted_password = v_encrypted_pw;

  INSERT INTO public.users (account_id, full_name, email_address, account_role, home_dept)
  VALUES (v_student_it_id, 'Student IT Author', 'student.it@dlsu.edu.ph', 'student', 'IT')
  ON CONFLICT (account_id) DO UPDATE SET account_role = 'student', home_dept = 'IT';

  -- 3. Student CT Account
  INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
  VALUES (v_student_ct_id, '00000000-0000-0000-0000-000000000000', 'student.ct@dlsu.edu.ph', v_encrypted_pw, NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Student CT Author"}', NOW(), NOW(), 'authenticated', 'authenticated')
  ON CONFLICT (id) DO UPDATE SET encrypted_password = v_encrypted_pw;

  INSERT INTO public.users (account_id, full_name, email_address, account_role, home_dept)
  VALUES (v_student_ct_id, 'Student CT Author', 'student.ct@dlsu.edu.ph', 'student', 'CT')
  ON CONFLICT (account_id) DO UPDATE SET account_role = 'student', home_dept = 'CT';

  -- 4. ST Coordinator Account
  INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
  VALUES (v_coord_st_id, '00000000-0000-0000-0000-000000000000', 'coordinator.st@dlsu.edu.ph', v_encrypted_pw, NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"ST Department Coordinator"}', NOW(), NOW(), 'authenticated', 'authenticated')
  ON CONFLICT (id) DO UPDATE SET encrypted_password = v_encrypted_pw;

  INSERT INTO public.users (account_id, full_name, email_address, account_role, home_dept)
  VALUES (v_coord_st_id, 'ST Department Coordinator', 'coordinator.st@dlsu.edu.ph', 'coordinator', 'ST')
  ON CONFLICT (account_id) DO UPDATE SET account_role = 'coordinator', home_dept = 'ST';

  -- 5. IT Coordinator Account
  INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
  VALUES (v_coord_it_id, '00000000-0000-0000-0000-000000000000', 'coordinator.it@dlsu.edu.ph', v_encrypted_pw, NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"IT Department Coordinator"}', NOW(), NOW(), 'authenticated', 'authenticated')
  ON CONFLICT (id) DO UPDATE SET encrypted_password = v_encrypted_pw;

  INSERT INTO public.users (account_id, full_name, email_address, account_role, home_dept)
  VALUES (v_coord_it_id, 'IT Department Coordinator', 'coordinator.it@dlsu.edu.ph', 'coordinator', 'IT')
  ON CONFLICT (account_id) DO UPDATE SET account_role = 'coordinator', home_dept = 'IT';

  -- 6. CT Coordinator Account
  INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
  VALUES (v_coord_ct_id, '00000000-0000-0000-0000-000000000000', 'coordinator.ct@dlsu.edu.ph', v_encrypted_pw, NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"CT Department Coordinator"}', NOW(), NOW(), 'authenticated', 'authenticated')
  ON CONFLICT (id) DO UPDATE SET encrypted_password = v_encrypted_pw;

  INSERT INTO public.users (account_id, full_name, email_address, account_role, home_dept)
  VALUES (v_coord_ct_id, 'CT Department Coordinator', 'coordinator.ct@dlsu.edu.ph', 'coordinator', 'CT')
  ON CONFLICT (account_id) DO UPDATE SET account_role = 'coordinator', home_dept = 'CT';

  -- 7. CCS Assistant Account
  INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
  VALUES (v_assistant_id, '00000000-0000-0000-0000-000000000000', 'assistant.ccs@dlsu.edu.ph', v_encrypted_pw, NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"CCS Repository Assistant"}', NOW(), NOW(), 'authenticated', 'authenticated')
  ON CONFLICT (id) DO UPDATE SET encrypted_password = v_encrypted_pw;

  INSERT INTO public.users (account_id, full_name, email_address, account_role, home_dept)
  VALUES (v_assistant_id, 'CCS Repository Assistant', 'assistant.ccs@dlsu.edu.ph', 'assistant', NULL)
  ON CONFLICT (account_id) DO UPDATE SET account_role = 'assistant', home_dept = NULL;

  -- 8. CCS Administrator Account
  INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, aud)
  VALUES (v_admin_id, '00000000-0000-0000-0000-000000000000', 'admin.ccs@dlsu.edu.ph', v_encrypted_pw, NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"CCS Repository Administrator"}', NOW(), NOW(), 'authenticated', 'authenticated')
  ON CONFLICT (id) DO UPDATE SET encrypted_password = v_encrypted_pw;

  INSERT INTO public.users (account_id, full_name, email_address, account_role, home_dept)
  VALUES (v_admin_id, 'CCS Repository Administrator', 'admin.ccs@dlsu.edu.ph', 'admin', NULL)
  ON CONFLICT (account_id) DO UPDATE SET account_role = 'admin', home_dept = NULL;

END $$;
