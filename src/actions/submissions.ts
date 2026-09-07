'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { AdricLab, DisciplineType, EmbargoSpan, ReleaseType } from '@/types/database';

export interface SubmissionActionResponse {
  success: boolean;
  submissionId?: string;
  error?: string;
}

/**
 * Create Submission Draft Action
 * Creates a new thesis submission entry for the logged-in student
 */
export async function createSubmissionAction(
  formData: FormData
): Promise<SubmissionActionResponse> {
  const workTitle = formData.get('work_title') as string;
  const abstractText = formData.get('abstract_text') as string;
  const discipline = formData.get('discipline') as DisciplineType;
  const adricLab = (formData.get('adric_lab') as AdricLab) || null;
  const degreeName = formData.get('degree_name') as string;
  const releaseType = (formData.get('release_type') as ReleaseType) || 'immediate';
  const embargoSpan = (formData.get('embargo_span') as EmbargoSpan) || 'none';
  const ipCovered = formData.get('ip_covered') === 'true';

  if (!workTitle || !abstractText || !discipline || !degreeName) {
    return { success: false, error: 'Please fill in all required submission fields.' };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Unauthorized: Student must be logged in.' };
  }

  const { data, error } = await (supabase
    .from('submissions') as any)
    .insert({
      student_id: user.id,
      work_title: workTitle,
      abstract_text: abstractText,
      discipline,
      adric_lab: adricLab,
      degree_name: degreeName,
      release_type: releaseType,
      embargo_span: embargoSpan,
      ip_covered: ipCovered,
      review_state: 'active',
    })
    .select('submission_id')
    .single();

  if (error || !data) {
    return { success: false, error: error?.message || 'Failed to create submission.' };
  }

  revalidatePath('/student/queue');
  redirect('/student/queue');
}

/**
 * Delete Submission Draft Action
 */
export async function deleteSubmissionAction(
  submissionId: string
): Promise<SubmissionActionResponse> {
  if (!submissionId) {
    return { success: false, error: 'Submission ID is required.' };
  }

  const supabase = await createClient();
  const { error } = await (supabase
    .from('submissions') as any)
    .delete()
    .eq('submission_id', submissionId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath('/student/queue');
  return { success: true };
}
