import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../models/models';

/** Transforme une erreur HTTP en message lisible (détails de validation compris). */
export function apiErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return "Can't reach the server. Is it running?";
    const body = err.error as ApiError | null;
    if (body?.details?.length) return body.details.join(' · ');
    if (body?.message) return body.message;
  }
  return fallback;
}
