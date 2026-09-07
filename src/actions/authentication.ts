'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import roster from '@/lib/data/roster.json';
import { DepartmentType, UserRole } from '@/types/database';

export interface AuthResponse {
  success: boolean;
  error?: string;
}

/**
 * Sign In Action
 * Authenticates an existing user with email and password
 */
export async function signInAction(formData: FormData): Promise<AuthResponse> {
  const email = (formData.get('email') as string)?.trim().toLowerCase();
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { success: false, error: 'Email and password are required.' };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/', 'layout');
  redirect('/common/dashboard');
}

/**
 * Sign Up Action
 * Verifies email domain (@dlsu.edu.ph) and authorized roster status.
 * Automatically provisions pre-configured role and department.
 */
export async function signUpAction(formData: FormData): Promise<AuthResponse> {
  const email = (formData.get('email') as string)?.trim().toLowerCase();
  const password = formData.get('password') as string;
  const submittedName = (formData.get('full_name') as string)?.trim();

  if (!email || !password) {
    return { success: false, error: 'Email and password are required.' };
  }

  // 1. Institutional Domain Verification
  if (!email.endsWith('@dlsu.edu.ph') && !email.endsWith('@gbox.dlsu.edu.ph')) {
    return {
      success: false,
      error: 'Registration requires an official DLSU email address (@dlsu.edu.ph).',
    };
  }

  // 2. Pre-Approved Roster Verification
  const rosterEntry = roster.find((entry) => entry.email.toLowerCase() === email);

  if (!rosterEntry) {
    return {
      success: false,
      error:
        'Email address not found in the authorized DLSU CCS roster. Please contact your thesis coordinator or department administrator.',
    };
  }

  const fullName = submittedName || rosterEntry.full_name;
  const role = rosterEntry.role as UserRole;
  const homeDept = rosterEntry.home_dept as DepartmentType | null;

  const supabase = await createClient();

  // 3. Create user in Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  });

  if (authError || !authData.user) {
    return {
      success: false,
      error: authError?.message || 'Failed to create user account.',
    };
  }

  // 4. Insert into public.users with pre-configured role & department
  const { error: profileError } = await (supabase.from('users') as any).insert({
    account_id: authData.user.id,
    full_name: fullName,
    email_address: email,
    account_role: role,
    home_dept: homeDept,
  });

  if (profileError) {
    return { success: false, error: profileError.message };
  }

  revalidatePath('/', 'layout');
  redirect('/common/dashboard');
}

/**
 * Sign Out Action
 * Terminates user session and redirects to sign in
 */
export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/common/sign_in');
}
