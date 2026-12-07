import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAsync } from "./useAsync.js";

describe("useAsync", () => {
  it("moves through loading and success states", async () => {
    const task = vi.fn().mockResolvedValue({ data: ["A book"] });
    const { result } = renderHook(() => useAsync(task));

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("success"));
    expect(result.current.data).toEqual({ data: ["A book"] });
  });

  it("moves through loading and error states and exposes retry", async () => {
    const failure = new Error("Could not load");
    const task = vi
      .fn()
      .mockRejectedValueOnce(failure)
      .mockResolvedValueOnce({ data: [] });
    const { result } = renderHook(() => useAsync(task));

    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.error).toBe(failure);

    await act(async () => {
      await result.current.retry();
    });
    expect(result.current.status).toBe("success");
  });
});
