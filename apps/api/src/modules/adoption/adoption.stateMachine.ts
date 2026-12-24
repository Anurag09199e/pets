import type { AdoptionStatus, ReviewDecision } from '@petworld/types';
import { AppError } from '../../utils/appError.js';

const ALLOWED_TRANSITIONS: Record<AdoptionStatus, ReadonlyArray<AdoptionStatus>> = {
  SUBMITTED: ['UNDER_REVIEW', 'REJECTED', 'WITHDRAWN'],
  UNDER_REVIEW: ['APPROVED', 'REJECTED', 'WITHDRAWN'],
  APPROVED: ['COMPLETED', 'REJECTED', 'WITHDRAWN'],
  REJECTED: [],
  WITHDRAWN: [],
  COMPLETED: [],
};

export function canTransitionAdoptionStatus(
  current: AdoptionStatus,
  next: AdoptionStatus,
): boolean {
  if (current === next) return true;
  return ALLOWED_TRANSITIONS[current].includes(next);
}

export function assertAdoptionTransition(
  current: AdoptionStatus,
  next: AdoptionStatus,
): void {
  if (!canTransitionAdoptionStatus(current, next)) {
    throw new AppError(
      `Invalid adoption application status transition from ${current} to ${next}`,
      409,
    );
  }
}

// Final APPROVED status requires BOTH shelter approval and admin approval.
export function resolveApplicationStatusAfterReview(input: {
  currentStatus: AdoptionStatus;
  action: 'START_REVIEW' | 'APPROVE' | 'REJECT';
  shelterDecision?: ReviewDecision;
  adminDecision?: ReviewDecision;
}): AdoptionStatus {
  if (['REJECTED', 'WITHDRAWN', 'COMPLETED'].includes(input.currentStatus)) {
    throw new AppError(
      `Cannot review an application that is already ${input.currentStatus}`,
      409,
    );
  }

  if (input.action === 'REJECT') {
    assertAdoptionTransition(input.currentStatus, 'REJECTED');
    return 'REJECTED';
  }

  if (input.action === 'START_REVIEW') {
    if (input.currentStatus === 'SUBMITTED') {
      return 'UNDER_REVIEW';
    }
    return input.currentStatus;
  }

  // APPROVE: both shelter and admin must have approved for final APPROVED status.
  if (
    input.shelterDecision === 'APPROVED' &&
    input.adminDecision === 'APPROVED'
  ) {
    return 'APPROVED';
  }

  return 'UNDER_REVIEW';
}
