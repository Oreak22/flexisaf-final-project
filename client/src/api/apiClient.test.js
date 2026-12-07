import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ request: vi.fn() }));

vi.mock("axios", () => ({
  default: {
    create: () => ({ request: mocks.request }),
    isCancel: (error) => error?.code === "ERR_CANCELED",
  },
}));

import { apiClient, ApiError } from "./apiClient.js";

afterEach(() => mocks.request.mockReset());

describe("apiClient", () => {
  it("normalizes server errors", async () => {
    mocks.request.mockRejectedValue({
      response: {
        status: 409,
        data: {
          error: {
            code: "DUPLICATE_RESERVATION",
            message: "Already reserved.",
            details: {},
          },
        },
        headers: { "x-request-id": "req-1" },
      },
    });

    await expect(
      apiClient.post("/api/reservations", { studentId: "1", bookId: "2" }),
    ).rejects.toMatchObject({
      code: "DUPLICATE_RESERVATION",
      status: 409,
      message: "Already reserved.",
    });
  });

  it("normalizes network failures", async () => {
    mocks.request.mockRejectedValue(new Error("Network Error"));

    await expect(
      apiClient.get("/api/books", { retries: 0 }),
    ).rejects.toBeInstanceOf(ApiError);
  });

  it("normalizes Axios cancellation", async () => {
    mocks.request.mockRejectedValue({ code: "ERR_CANCELED" });

    await expect(
      apiClient.get("/api/books", { retries: 0 }),
    ).rejects.toMatchObject({ code: "REQUEST_ABORTED" });
  });
});
