import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axe from "axe-core";
import App from "./App.jsx";

describe("App", () => {
  it("shows the library catalogue", () => {
    window.history.pushState({}, "", "/books");
    render(
      <MemoryRouter initialEntries={["/books"]}>
        <App />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: "Find your next book" }),
    ).toBeInTheDocument();
  });

  it("has no axe accessibility violations on the catalogue page", async () => {
    const { container } = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
