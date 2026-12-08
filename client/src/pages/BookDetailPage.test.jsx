import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi } from "vitest";
import BookDetailPage from "./BookDetailPage.jsx";
import { OfflineProvider } from "../context/OfflineContext.jsx";

vi.mock("../api/libraryApi.js", () => ({
  getBook: vi.fn(),
}));
vi.mock("../features/reservations/ReserveButton.jsx", () => ({
  default: () => <button type="button">Reserve this book</button>,
}));
vi.mock("../features/ai-suggestions/SuggestionDraftEditor.jsx", () => ({
  default: () => <section>Related book suggestions</section>,
}));

import { getBook } from "../api/libraryApi.js";

function renderPage() {
  return render(
    <OfflineProvider>
      <MemoryRouter initialEntries={["/books/book-001"]}>
        <Routes>
          <Route path="/books/:bookId" element={<BookDetailPage />} />
        </Routes>
      </MemoryRouter>
    </OfflineProvider>,
  );
}

describe("BookDetailPage", () => {
  it("renders the improved book overview and availability panel", async () => {
    getBook.mockResolvedValue({
      data: {
        id: "book-001",
        title: "The Lantern Map",
        author: "Ava Winters",
        isbn: "978-0000000001",
        genre: "Adventure",
        summary: "A thoughtful adventure about maps and courage.",
        readingLevel: "intermediate",
        themes: ["maps", "friendship"],
        coverUrl: "https://placehold.co/600x900/2A4D7C/FFFFFF/png?text=Lantern",
        copiesTotal: 3,
        copiesAvailable: 2,
      },
    });

    renderPage();

    expect(
      await screen.findByRole("heading", { name: "The Lantern Map" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "About this book" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Cover of The Lantern Map" }),
    ).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText(/copies available/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reserve this book" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Related book suggestions")).toBeInTheDocument();
  });
});
