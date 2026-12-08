import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import ReserveButton from "./ReserveButton.jsx";
import { AuthProvider } from "../../context/AuthContext.jsx";
import { ToastProvider } from "../../components/common/index.jsx";

vi.mock("../../api/libraryApi.js", () => ({
  createReservation: vi.fn(),
}));

import { createReservation } from "../../api/libraryApi.js";

describe("ReserveButton", () => {
  it("shows pending and success states", async () => {
    createReservation.mockResolvedValue({ data: { id: "reservation-1" } });
    render(
      <AuthProvider>
        <ToastProvider>
          <ReserveButton bookId="book-001" copiesAvailable={2} />
        </ToastProvider>
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Reserve this book" }));
    expect(screen.getByRole("button", { name: "Requesting…" })).toBeDisabled();

    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Reservation requested" }),
      ).toBeDisabled(),
    );
  });

  it("shows a duplicate/conflict error and retry action", async () => {
    createReservation.mockRejectedValue({
      code: "DUPLICATE_RESERVATION",
      message: "You already have an active request for this book.",
    });
    render(
      <AuthProvider>
        <ToastProvider>
          <ReserveButton bookId="book-001" copiesAvailable={2} />
        </ToastProvider>
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Reserve this book" }));

    await waitFor(() => {
      expect(
        screen
          .getAllByRole("alert")
          .some((element) =>
            element.textContent.includes("You already have an active request"),
          ),
      ).toBe(true);
    });
    expect(
      screen.getByRole("button", { name: "Try again" }),
    ).toBeInTheDocument();
  });

  it("prevents reservation when there are no copies", () => {
    render(
      <AuthProvider>
        <ToastProvider>
          <ReserveButton bookId="book-001" copiesAvailable={0} />
        </ToastProvider>
      </AuthProvider>,
    );
    expect(
      screen.getByRole("button", { name: "Currently unavailable" }),
    ).toBeDisabled();
  });
});
