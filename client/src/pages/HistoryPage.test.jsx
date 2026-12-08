import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import HistoryPage from "./HistoryPage.jsx";
import { AuthProvider } from "../context/AuthContext.jsx";
import { OfflineProvider } from "../context/OfflineContext.jsx";
import { ToastProvider } from "../components/common/index.jsx";

vi.mock("../api/libraryApi.js", () => ({
  listLoans: vi.fn(),
}));

import { listLoans } from "../api/libraryApi.js";

function renderPage() {
  return render(
    <MemoryRouter>
      <OfflineProvider>
        <AuthProvider>
          <ToastProvider>
            <HistoryPage />
          </ToastProvider>
        </AuthProvider>
      </OfflineProvider>
    </MemoryRouter>,
  );
}

describe("HistoryPage", () => {
  it("renders active and returned loans", async () => {
    listLoans.mockResolvedValue({
      data: [
        {
          id: "loan-1",
          bookId: "book-1",
          borrowedAt: "2026-11-01T00:00:00.000Z",
          dueAt: "2026-11-20T00:00:00.000Z",
          returnedAt: null,
          status: "overdue",
          book: { title: "The Lantern Map", author: "Ava Winters" },
        },
        {
          id: "loan-2",
          bookId: "book-2",
          borrowedAt: "2026-10-01T00:00:00.000Z",
          dueAt: "2026-10-20T00:00:00.000Z",
          returnedAt: "2026-10-18T00:00:00.000Z",
          status: "returned",
          book: { title: "The Clockwork Orchard", author: "Milo Hart" },
        },
      ],
    });

    renderPage();

    expect(
      (await screen.findAllByText("The Lantern Map")).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("The Clockwork Orchard").length).toBeGreaterThan(
      0,
    );
  });

  it("renders empty history", async () => {
    listLoans.mockResolvedValue({ data: [] });
    renderPage();
    expect(
      await screen.findByRole("heading", { name: "No books borrowed yet" }),
    ).toBeInTheDocument();
  });

  it("requests a status-filtered loan list", async () => {
    listLoans.mockResolvedValue({ data: [] });
    renderPage();

    await waitFor(() => expect(listLoans).toHaveBeenCalled());
    fireEvent.change(
      screen.getByRole("combobox", { name: "Filter loan status" }),
      {
        target: { value: "overdue" },
      },
    );

    await waitFor(() =>
      expect(listLoans).toHaveBeenCalledWith(
        "student-001",
        "overdue",
        expect.any(Object),
      ),
    );
  });
});
