import { act, renderHook, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import { AuthProvider } from "../../context/AuthContext.jsx";

vi.mock("../../api/libraryApi.js", () => ({
  listAlerts: vi.fn(),
  markAlertRead: vi.fn(),
}));

import { listAlerts, markAlertRead } from "../../api/libraryApi.js";
import { useAlerts } from "./useAlerts.js";

function wrapper({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe("useAlerts", () => {
  it("loads unread alerts and marks one read optimistically", async () => {
    listAlerts.mockResolvedValue({
      data: [
        {
          id: "alert-loan-001",
          type: "overdue",
          message: "Overdue",
          readAt: null,
        },
      ],
    });
    markAlertRead.mockResolvedValue({
      data: {
        id: "alert-loan-001",
        type: "overdue",
        message: "Overdue",
        readAt: "2026-11-30T00:00:00.000Z",
      },
    });

    const { result } = renderHook(() => useAlerts({ interval: 60000 }), {
      wrapper,
    });
    await waitFor(() => expect(result.current.status).toBe("success"));
    expect(result.current.unreadCount).toBe(1);

    await act(async () => {
      await result.current.markRead("alert-loan-001");
    });
    expect(result.current.unreadCount).toBe(0);
  });

  it("rolls back optimistic read on failure", async () => {
    listAlerts.mockResolvedValue({
      data: [
        {
          id: "alert-loan-001",
          type: "due_soon",
          message: "Due soon",
          readAt: null,
        },
      ],
    });
    markAlertRead.mockRejectedValue({ message: "Could not update alert" });

    const { result } = renderHook(() => useAlerts({ interval: 60000 }), {
      wrapper,
    });
    await waitFor(() => expect(result.current.status).toBe("success"));

    await expect(
      act(async () => {
        await result.current.markRead("alert-loan-001");
      }),
    ).rejects.toMatchObject({ message: "Could not update alert" });
    expect(result.current.unreadCount).toBe(1);
  });
});
