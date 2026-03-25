import {
  getErrorMessages,
  getFirstErrorMessage,
  extractApiError,
  getTraceId,
  ApiErrorResponse,
} from "@/types/BaseResponse";

function makeAxiosError(data: ApiErrorResponse) {
  return { response: { data } };
}

const sampleApiError: ApiErrorResponse = {
  success: false,
  status_code: 422,
  trace_id: "abc-123",
  timestamp: "2026-03-24T12:00:00Z",
  message: "Validation failed",
  errors: [
    { field: "title", message: "must not be blank", code: "BLANK" },
    { field: null, message: "general error", code: "GENERAL" },
  ],
};

const sampleApiErrorNoFields: ApiErrorResponse = {
  success: false,
  status_code: 500,
  trace_id: "def-456",
  timestamp: "2026-03-24T12:00:00Z",
  message: "Internal server error",
  errors: [],
};

describe("extractApiError", () => {
  it("extracts ApiErrorResponse from an axios-like error", () => {
    const result = extractApiError(makeAxiosError(sampleApiError));
    expect(result).toEqual(sampleApiError);
  });

  it("returns null for a plain Error", () => {
    expect(extractApiError(new Error("fail"))).toBeNull();
  });

  it("returns null for null/undefined", () => {
    expect(extractApiError(null)).toBeNull();
    expect(extractApiError(undefined)).toBeNull();
  });

  it("returns null for an object without response", () => {
    expect(extractApiError({ message: "oops" })).toBeNull();
  });

  it("returns null when response.data lacks trace_id", () => {
    expect(extractApiError({ response: { data: { message: "nope" } } })).toBeNull();
  });
});

describe("getErrorMessages", () => {
  it("returns formatted field errors when present", () => {
    const messages = getErrorMessages(makeAxiosError(sampleApiError));
    expect(messages).toEqual(["Title: must not be blank", "general error"]);
  });

  it("returns the top-level message when errors array is empty", () => {
    const messages = getErrorMessages(makeAxiosError(sampleApiErrorNoFields));
    expect(messages).toEqual(["Internal server error"]);
  });

  it("returns a fallback message for non-API errors", () => {
    const messages = getErrorMessages(new Error("network down"));
    expect(messages).toEqual(["An unexpected error occurred. Please try again."]);
  });
});

describe("getFirstErrorMessage", () => {
  it("returns the first field error message", () => {
    expect(getFirstErrorMessage(makeAxiosError(sampleApiError))).toBe(
      "Title: must not be blank"
    );
  });

  it("returns a fallback for non-API errors", () => {
    expect(getFirstErrorMessage("random string")).toBe(
      "An unexpected error occurred. Please try again."
    );
  });
});

describe("getTraceId", () => {
  it("returns the trace_id from an API error", () => {
    expect(getTraceId(makeAxiosError(sampleApiError))).toBe("abc-123");
  });

  it("returns null for non-API errors", () => {
    expect(getTraceId(new Error("nope"))).toBeNull();
  });
});
