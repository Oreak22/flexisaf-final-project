import { render, screen } from "@testing-library/react";
import axe from "axe-core";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Chip,
  Icon,
  IconButton,
  Input,
  Select,
  Skeleton,
  Spinner,
  Tooltip,
  VisuallyHidden,
} from "./index.jsx";

describe("UI primitives", () => {
  it("renders the shared controls and semantic primitives", () => {
    const { container } = render(
      <>
        <Button>Save</Button>
        <IconButton label="Close">
          <Icon name="close" />
        </IconButton>
        <label htmlFor="title">Title</label>
        <Input id="title" />
        <label htmlFor="level">Level</label>
        <Select id="level">
          <option>All levels</option>
        </Select>
        <Checkbox label="Available only" />
        <Badge variant="success">Available</Badge>
        <Chip>Fantasy</Chip>
        <Card as="article">Book details</Card>
        <Avatar name="Ada Lovelace" />
        <Spinner label="Loading books" />
        <Skeleton variant="title" />
        <Icon label="Book" name="book" />
        <Tooltip text="Helpful detail">
          <Button variant="ghost">More</Button>
        </Tooltip>
        <VisuallyHidden>Screen reader helper</VisuallyHidden>
      </>,
    );

    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "Available only" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toHaveTextContent(
      "AL",
    );
    expect(
      screen.getByRole("status", { name: "Loading books" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Book details")).toBeInTheDocument();
    expect(container.querySelector(".ui-skeleton")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("has no axe accessibility violations in the primitive sample", async () => {
    const { container } = render(
      <>
        <Button>Continue</Button>
        <label htmlFor="book-title">Book title</label>
        <Input id="book-title" />
        <Checkbox label="Available now" />
        <IconButton label="Close">
          <Icon name="close" />
        </IconButton>
      </>,
    );
    const results = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
