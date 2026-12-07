import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AsyncBoundary } from "./AsyncBoundary.jsx";

describe("AsyncBoundary", () => {
  it("renders loading, success, empty, and error states", () => {
    const { rerender } = render(
      <AsyncBoundary status="loading" isEmpty={() => false}>
        {" "}
        {() => null}{" "}
      </AsyncBoundary>,
    );
    expect(screen.getByRole("status")).toBeInTheDocument();

    rerender(
      <AsyncBoundary
        status="success"
        data={[1]}
        isEmpty={(data) => data.length === 0}
      >
        {(data) => <p>{data.length} item</p>}
      </AsyncBoundary>,
    );
    expect(screen.getByText("1 item")).toBeInTheDocument();

    rerender(
      <AsyncBoundary
        status="success"
        data={[]}
        isEmpty={(data) => data.length === 0}
        emptyTitle="No matches"
      >
        {() => null}
      </AsyncBoundary>,
    );
    expect(
      screen.getByRole("heading", { name: "No matches" }),
    ).toBeInTheDocument();

    rerender(
      <AsyncBoundary
        status="error"
        error={{ message: "Network down" }}
        retry={vi.fn()}
      >
        {() => null}
      </AsyncBoundary>,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
