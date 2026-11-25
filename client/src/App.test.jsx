import { render, screen } from "@testing-library/react";
import App from "./App.jsx";

describe("App", () => {
  it("shows the school library landing heading", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: "School Library" }),
    ).toBeInTheDocument();
  });
});
