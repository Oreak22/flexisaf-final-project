import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import {
  Banner,
  ConfirmDialog,
  Drawer,
  EmptyState,
  ErrorState,
  FilterPanel,
  FormField,
  Modal,
  Pagination,
  SearchBar,
  StatusBadge,
  Tabs,
  Toast,
  ToastProvider,
  useToast,
} from "./index.jsx";
import { Button, Checkbox, Input } from "../ui/index.jsx";

function ToastAction() {
  const showToast = useToast();
  return <Button onClick={() => showToast("Saved")}>Show message</Button>;
}

describe("common components", () => {
  it("renders search, filters, tabs, pagination, and status feedback", () => {
    const onSearch = vi.fn();
    const onPageChange = vi.fn();
    render(
      <>
        <SearchBar onSubmit={onSearch} value="Moon" />
        <FilterPanel title="Reading level">
          <Checkbox label="Middle grade" />
        </FilterPanel>
        <Tabs
          tabs={[
            { id: "one", label: "One", content: "First panel" },
            { id: "two", label: "Two", content: "Second panel" },
          ]}
        />
        <Pagination onPageChange={onPageChange} page={2} pageCount={3} />
        <StatusBadge status="overdue" />
      </>,
    );

    fireEvent.submit(screen.getByRole("search"));
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    fireEvent.click(screen.getByRole("tab", { name: "Two" }));
    expect(onSearch).toHaveBeenCalledWith("Moon");
    expect(onPageChange).toHaveBeenCalledWith(3);
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Second panel");
    expect(screen.getByText("overdue")).toBeInTheDocument();
  });

  it("renders banners, empty and error states, form fields, and toasts", () => {
    const onRetry = vi.fn();
    render(
      <ToastProvider>
        <ToastAction />
        <Banner title="Tip">Try a new search.</Banner>
        <EmptyState title="No books">Change your filters.</EmptyState>
        <ErrorState onRetry={onRetry}>Please retry.</ErrorState>
        <FormField
          control={<Input />}
          error="A title is required."
          label="Book title"
        />
        <Toast duration={0}>Saved successfully</Toast>
      </ToastProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    fireEvent.click(screen.getByRole("button", { name: "Show message" }));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert")).toHaveTextContent("Please retry.");
    expect(screen.getByLabelText("Book title")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByText("Saved successfully")).toBeInTheDocument();
    expect(screen.getByText("Saved")).toBeInTheDocument();
  });

  it("renders and dismisses modal, drawer, and confirmation dialog actions", () => {
    const onClose = vi.fn();
    render(
      <>
        <Modal onClose={onClose} open title="Book details">
          A short summary.
        </Modal>
        <Drawer onClose={onClose} open title="Filters">
          Choose a genre.
        </Drawer>
        <ConfirmDialog
          onClose={onClose}
          onConfirm={onClose}
          open
          title="Cancel reservation?"
        >
          This cannot be undone.
        </ConfirmDialog>
      </>,
    );

    expect(screen.getAllByRole("dialog")).toHaveLength(3);
    fireEvent.click(screen.getAllByRole("button", { name: "Close dialog" })[0]);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("provides an accessible modal and closes it with Escape", async () => {
    const onClose = vi.fn();
    render(
      <main>
        <Button>Open details</Button>
        <Modal onClose={onClose} open title="Book details">
          <p>Details about the selected book.</p>
        </Modal>
      </main>,
    );

    expect(
      screen.getByRole("dialog", { name: "Book details" }),
    ).toBeInTheDocument();
    const closeButton = screen.getByRole("button", { name: "Close dialog" });
    expect(document.activeElement).toBe(closeButton);
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(closeButton);
    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(closeButton);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledOnce();
    const results = await axe.run(document.body, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
