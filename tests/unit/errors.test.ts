import { AppError, handleApiError } from "@/_lib/utils/errors";

// Mock NextResponse
jest.mock("next/server", () => ({
  NextResponse: {
    json: (body: unknown, init?: { status?: number }) => ({
      body,
      status: init?.status || 200,
    }),
  },
}));

describe("AppError", () => {
  it("creates error with default status", () => {
    const error = new AppError("Something went wrong");
    expect(error.message).toBe("Something went wrong");
    expect(error.statusCode).toBe(500);
    expect(error.name).toBe("AppError");
  });

  it("creates error with custom status and code", () => {
    const error = new AppError("Not found", 404, "NOT_FOUND");
    expect(error.statusCode).toBe(404);
    expect(error.code).toBe("NOT_FOUND");
  });
});

describe("handleApiError", () => {
  it("handles AppError", () => {
    const error = new AppError("Test error", 400, "TEST");
    const response = handleApiError(error) as unknown as { body: { error: string; code: string }; status: number };
    expect(response.body.error).toBe("Test error");
    expect(response.body.code).toBe("TEST");
    expect(response.status).toBe(400);
  });

  it("handles unknown errors", () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation();
    const response = handleApiError(new Error("unknown")) as unknown as { body: { error: string }; status: number };
    expect(response.body.error).toBe("Internal server error");
    expect(response.status).toBe(500);
    consoleSpy.mockRestore();
  });
});
