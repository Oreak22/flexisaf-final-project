import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useDebounce } from "./useDebounce.js";

describe("useDebounce", () => {
  it("updates only after the delay", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      {
        initialProps: { value: "mo" },
      },
    );

    rerender({ value: "moon" });
    expect(result.current).toBe("mo");

    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe("moon");
    vi.useRealTimers();
  });
});
