/** Standard error detail from the API */
export interface ApiErrorDetail {
  field: string | null;
  message: string;
  code: string;
}

/** Standard error response from the API */
export interface ApiErrorResponse {
  success: false;
  status_code: number;
  trace_id: string;
  timestamp: string;
  message: string;
  errors: ApiErrorDetail[];
}

/** Helper to extract user-friendly error messages from API error */
export function getErrorMessages(error: unknown): string[] {
  const apiError = extractApiError(error);
  if (!apiError) return ["An unexpected error occurred. Please try again."];

  // If there are field-specific errors, format them nicely
  if (apiError.errors.length > 0) {
    return apiError.errors.map((e) => {
      if (e.field) {
        return `${capitalizeField(e.field)}: ${e.message}`;
      }
      return e.message;
    });
  }

  return [apiError.message];
}

/** Extract the first user-friendly message */
export function getFirstErrorMessage(error: unknown): string {
  const messages = getErrorMessages(error);
  return messages[0] || "An unexpected error occurred.";
}

/** Extract ApiErrorResponse from an Axios error or unknown */
export function extractApiError(error: unknown): ApiErrorResponse | null {
  if (error && typeof error === "object" && "response" in error) {
    const axiosError = error as { response?: { data?: ApiErrorResponse } };
    const data = axiosError.response?.data;
    if (data && "trace_id" in data && "errors" in data) {
      return data;
    }
  }
  return null;
}

/** Get trace_id for support/debugging */
export function getTraceId(error: unknown): string | null {
  const apiError = extractApiError(error);
  return apiError?.trace_id || null;
}

function capitalizeField(field: string): string {
  return field
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
