'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { DecisionType, ReviewStage } from '@/types/database';

export interface ReviewActionResponse {
  success: boolean;
  error?: string;
}

/**
 * Submit Review Action
 * Records coordinator validation, administrator approval, or assistant document prep decision
 */
export async function submitReviewAction(
  submissionId: string,
  stage: ReviewStage,
  decision: DecisionType,
  notes?: string
): Promise<ReviewActionResponse> {
  if (!submissionId || !stage || !decision) {
    return { success: false, error: 'Missing required review fields.' };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Unauthorized: User session not found.' };
  }

  // 1. Insert review action row
  const { error: reviewError } = await (supabase.from('review_actions') as any).insert({
    submission_id: submissionId,
    reviewer_id: user.id,
    review_stage: stage,
    decision_type: decision,
    review_notes: notes || null,
  });

  if (reviewError) {
    return { success: false, error: reviewError.message };
  }

  // 2. Update submission review_state based on decision & stage
  let nextState: 'active' | 'approved' | 'rejected' | 'published' = 'active';
  if (decision === 'reject' || decision === 'fail') {
    nextState = 'rejected';
  } else if (stage === 'scope' && decision === 'accept') {
    nextState = 'published';
  } else if (stage === 'compliance' && decision === 'pass') {
    nextState = 'approved';
  }

  const { error: updateError } = await (supabase
    .from('submissions') as any)
    .update({ review_state: nextState, updated_on: new Date().toISOString() })
    .eq('submission_id', submissionId);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  revalidatePath('/coordinator/queue');
  revalidatePath('/administrator/queue');
  revalidatePath('/assistant/queue');
  return { success: true };
}
