import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import App from "./App.jsx";

describe("App", () => {
  it("shows the component styleguide", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: "Component styleguide" }),
    ).toBeInTheDocument();
  });

  it("has no axe accessibility violations on the styleguide page", async () => {
    const { container } = render(<App />);
    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
