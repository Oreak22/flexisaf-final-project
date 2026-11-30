import { useState } from "react";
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
  useToast,
} from "../components/common/index.jsx";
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
} from "../components/ui/index.jsx";
import {
  Grid,
  PageContainer,
  PageHeader,
  Stack,
} from "../components/layout/index.jsx";
import "./styleguide.css";

/** Reusable section wrapper for the in-app component catalogue. */
function ComponentSection({ title, description, children }) {
  return (
    <section className="styleguide-section">
      <div className="styleguide-section__heading">
        <h2>{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

/** Documents shared primitives, composites, and layout components in one place. */
export default function StyleguidePage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(2);
  const [dialog, setDialog] = useState(null);
  const [retries, setRetries] = useState(0);
  const showToast = useToast();

  const tabs = [
    { id: "popular", label: "Popular", content: "Popular titles appear here." },
    {
      id: "new",
      label: "New arrivals",
      content: "Newly added books appear here.",
    },
  ];

  return (
    <PageContainer className="styleguide-page">
      <PageHeader
        description="Shared, accessible building blocks for the Reading Nook library app."
        eyebrow="Phase 1 · Design system"
        title="Component styleguide"
      />

      <ComponentSection
        description="Reusable actions with consistent sizes and semantic variants."
        title="Buttons and controls"
      >
        <Stack gap="3" direction="horizontal" align="center">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </Stack>
        <Stack
          className="styleguide-row"
          gap="2"
          direction="horizontal"
          align="center"
        >
          <Button size="sm" variant="primary">
            Small
          </Button>
          <Button size="md" variant="primary">
            Medium
          </Button>
          <Button size="lg" variant="primary">
            Large
          </Button>
          <Button disabled>Disabled</Button>
          <IconButton label="Small icon button" size="sm">
            <Icon name="close" size="sm" />
          </IconButton>
          <IconButton label="Medium icon button" size="md">
            <Icon name="close" />
          </IconButton>
          <IconButton label="Large icon button" size="lg">
            <Icon name="close" size="lg" />
          </IconButton>
        </Stack>
        <Grid columns={2}>
          <FormField
            control={<Input placeholder="Book title" />}
            help="Try a title, author, or theme."
            label="Search catalogue"
          />
          <FormField
            control={
              <Select defaultValue="all">
                <option value="all">All reading levels</option>
                <option value="middle">Middle grade</option>
              </Select>
            }
            label="Reading level"
          />
        </Grid>
        <Grid columns={4}>
          <Input aria-label="Small input" placeholder="Small" size="sm" />
          <Input aria-label="Large input" placeholder="Large" size="lg" />
          <Select aria-label="Small select" size="sm">
            <option>Small select</option>
          </Select>
          <Select aria-label="Large select" size="lg">
            <option>Large select</option>
          </Select>
        </Grid>
        <FormField
          control={<Input placeholder="Add a title" />}
          error="Enter at least one title word."
          label="Invalid input example"
        />
        <Checkbox defaultChecked label="Include available books" />
      </ComponentSection>

      <ComponentSection
        description="Compact labels, removable filters, and learner initials."
        title="Badges, chips, and avatars"
      >
        <Stack direction="horizontal" gap="2" align="center">
          <Badge>Neutral</Badge>
          <Badge variant="success">Available</Badge>
          <Badge variant="warning">Reserved</Badge>
          <Badge variant="danger">Overdue</Badge>
          <Badge variant="ai">AI draft</Badge>
          <Chip>Fantasy</Chip>
          <Chip variant="selected">Selected</Chip>
          <Chip onClick={() => showToast("Fantasy filter selected", "info")}>
            Click to select
          </Chip>
          <Chip onRemove={() => showToast("Fantasy filter removed", "info")}>
            Fantasy
          </Chip>
          <Avatar name="Ada Lovelace" />
          <Avatar name="Grace Hopper" size="sm" />
          <Avatar name="Katherine Johnson" size="lg" />
        </Stack>
        <Stack direction="horizontal" gap="2">
          <Card>Default card</Card>
          <Card variant="flat">Flat card</Card>
          <Card variant="interactive">Interactive card</Card>
        </Stack>
        <Stack direction="horizontal" gap="2" align="center">
          <StatusBadge status="available" />
          <StatusBadge status="returned" />
          <StatusBadge status="reserved" />
          <StatusBadge status="overdue" />
          <StatusBadge status="ai" />
        </Stack>
      </ComponentSection>

      <ComponentSection
        description="Loading, icon, and helper-text primitives."
        title="Feedback and utilities"
      >
        <Stack direction="horizontal" gap="4" align="center">
          <Spinner label="Loading books" />
          <Spinner label="Loading details" size="sm" />
          <Spinner label="Loading catalogue" size="lg" />
          <Skeleton />
          <Skeleton variant="title" />
          <Skeleton variant="avatar" />
          <Skeleton variant="card" />
          <Tooltip text="This helper appears on hover or keyboard focus.">
            <Button variant="ghost">Focus for a tip</Button>
          </Tooltip>
          <VisuallyHidden>Screen-reader-only helper text</VisuallyHidden>
        </Stack>
        <Stack direction="horizontal" gap="3" align="center">
          <Icon name="book" size="sm" />
          {[
            "search",
            "close",
            "check",
            "chevron-left",
            "chevron-right",
            "menu",
            "book",
            "info",
            "warning",
            "filter",
          ].map((name) => (
            <Icon key={name} label={name} name={name} />
          ))}
          <Icon name="book" size="lg" />
        </Stack>
      </ComponentSection>

      <ComponentSection
        description="Search, filters, and tab navigation for catalogue pages."
        title="Search and navigation"
      >
        <SearchBar
          onChange={(event) => setSearch(event.target.value)}
          onSubmit={() =>
            showToast(
              search ? `Searching for ${search}` : "Enter a book title first",
              "info",
            )
          }
          value={search}
        />
        <FilterPanel title="Reading filters">
          <Checkbox label="Available now" />
          <Checkbox label="Middle grade" />
        </FilterPanel>
        <FilterPanel defaultOpen title="Expanded filters">
          <Checkbox defaultChecked label="Fantasy" />
        </FilterPanel>
        <Tabs defaultValue="popular" tabs={tabs} />
        <Pagination onPageChange={setPage} page={page} pageCount={4} />
      </ComponentSection>

      <ComponentSection
        description="Friendly, actionable states for empty and failed requests."
        title="Async states and alerts"
      >
        <Grid columns={2}>
          <EmptyState
            action={<Button>Browse all books</Button>}
            title="No matches yet"
          >
            Try a different title or remove a filter.
          </EmptyState>
          <ErrorState onRetry={() => setRetries((count) => count + 1)}>
            {retries
              ? `Retry requested ${retries} times.`
              : "Your books could not load."}
          </ErrorState>
        </Grid>
        <Stack gap="2">
          <Banner title="Connection restored" variant="success">
            Your search can continue.
          </Banner>
          <Banner title="Due soon" variant="warning">
            Return the book by Friday.
          </Banner>
          <Banner title="Could not save" variant="danger">
            Please try again in a moment.
          </Banner>
          <Banner title="Tip" variant="info">
            You can reserve a book that is currently on loan.
          </Banner>
        </Stack>
        <Stack direction="horizontal" gap="2">
          <Toast duration={0} variant="info">
            Search saved.
          </Toast>
          <Toast duration={0} variant="warning">
            Book due soon.
          </Toast>
          <Toast duration={0} variant="danger">
            Reservation failed.
          </Toast>
        </Stack>
        <Card>
          <p>
            Card surfaces group related information and adapt to narrow screens.
          </p>
        </Card>
        <Toast duration={0} variant="success">
          Your reservation is ready for pickup.
        </Toast>
      </ComponentSection>

      <ComponentSection
        description="Keyboard-dismissible dialogs, a side drawer, and confirmation prompt."
        title="Dialogs"
      >
        <Stack direction="horizontal" gap="2">
          <Button onClick={() => setDialog("modal")}>Open modal</Button>
          <Button onClick={() => setDialog("drawer")} variant="ghost">
            Open drawer
          </Button>
          <Button onClick={() => setDialog("confirm")} variant="danger">
            Open confirmation
          </Button>
        </Stack>
        <Modal
          onClose={() => setDialog(null)}
          open={dialog === "modal"}
          title="Book details"
        >
          <p>Details and actions can be placed in this dialog.</p>
        </Modal>
        <Drawer
          onClose={() => setDialog(null)}
          open={dialog === "drawer"}
          title="Filters"
        >
          <Checkbox label="Available now" />
        </Drawer>
        <ConfirmDialog
          onClose={() => setDialog(null)}
          onConfirm={() => {
            setDialog(null);
            showToast("Reservation cancelled", "success");
          }}
          open={dialog === "confirm"}
          title="Cancel reservation?"
        >
          This action cannot be undone.
        </ConfirmDialog>
      </ComponentSection>

      <ComponentSection
        description="Responsive layout helpers that use the shared spacing and breakpoint scale."
        title="Layout grid"
      >
        <Grid columns={1}>
          <Card>One column</Card>
        </Grid>
        <Grid columns={2}>
          <Card>Two columns</Card>
          <Card>Two columns</Card>
        </Grid>
        <Grid columns={3}>
          <Card>Three columns</Card>
          <Card>Three columns</Card>
          <Card>Three columns</Card>
        </Grid>
      </ComponentSection>
    </PageContainer>
  );
}
