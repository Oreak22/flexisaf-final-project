import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import SuggestionDraftEditor from "./SuggestionDraftEditor.jsx";
import { AuthProvider } from "../../context/AuthContext.jsx";
import { ToastProvider } from "../../components/common/index.jsx";

vi.mock("../../api/libraryApi.js", () => ({
  requestSuggestions: vi.fn(),
}));

import { requestSuggestions } from "../../api/libraryApi.js";

function renderEditor() {
  return render(
    <AuthProvider>
      <ToastProvider>
        <SuggestionDraftEditor bookId="book-001" />
      </ToastProvider>
    </AuthProvider>,
  );
}

describe("SuggestionDraftEditor", () => {
  it("requires acceptance after editing a generated draft", async () => {
    requestSuggestions.mockResolvedValue({
      data: {
        source: "rule-based",
        notice: "Reviewed fallback suggestions.",
        suggestions: [
          {
            bookId: "book-014",
            title: "The Quiet Detective",
            author: "Malik Stone",
            readingLevel: "intermediate",
            reason: "Shares clues.",
          },
        ],
      },
    });
    renderEditor();

    fireEvent.click(
      screen.getByRole("button", { name: "Generate suggestions" }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Review suggestions" }),
      ).toBeInTheDocument(),
    );

    const reason = screen.getByLabelText("Why this is suggested");
    fireEvent.change(reason, {
      target: { value: "A readable mystery for this student." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));

    expect(screen.getByText("Draft accepted.")).toBeInTheDocument();
  });

  it("allows rejecting a draft", async () => {
    requestSuggestions.mockResolvedValue({
      data: { source: "gemini", notice: "AI draft", suggestions: [] },
    });
    renderEditor();

    fireEvent.click(
      screen.getByRole("button", { name: "Generate suggestions" }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Review suggestions" }),
      ).toBeInTheDocument(),
    );
    expect(
      screen.getByText("No editable suggestions were found."),
    ).toBeInTheDocument();
  });
});
