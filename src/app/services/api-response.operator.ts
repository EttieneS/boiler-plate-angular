import { HttpErrorResponse } from '@angular/common/http';
import { MonoTypeOperatorFunction, catchError, tap, throwError } from 'rxjs';
import { ApiResponse } from '../interfaces/api-response';
import { ApiError } from './api-error';

export function validateApiResponse<T>(): MonoTypeOperatorFunction<ApiResponse<T>> {
  return (source) => source.pipe(
    tap((response) => {
      if (response?.success !== true || !('data' in response)) {
        throw normalizeApiError(response, 200);
      }
    }),
    catchError((error: unknown) => {
      if (error instanceof ApiError) return throwError(() => error);
      if (error instanceof HttpErrorResponse) {
        return throwError(() => normalizeApiError(error.error, error.status));
      }
      return throwError(() => new ApiError('The server response could not be read. Please try again.', 0, {}));
    }),
  );
}

function normalizeApiError(body: unknown, status: number): ApiError {
  const response = typeof body === 'object' && body !== null ? body as Record<string, unknown> : {};
  const errors: Record<string, string[]> = {};
  const sourceErrors = response['errors'];
  if (typeof sourceErrors === 'object' && sourceErrors !== null) {
    for (const [field, messages] of Object.entries(sourceErrors)) {
      if (Array.isArray(messages)) {
        const usable = messages.filter((message): message is string => typeof message === 'string' && message.trim().length > 0);
        if (usable.length) errors[field] = usable;
      }
    }
  }
  const message = typeof response['message'] === 'string' && response['message'].trim()
    ? response['message'].trim()
    : 'The request could not be completed. Please try again.';
  return new ApiError(message, status, errors);
}
