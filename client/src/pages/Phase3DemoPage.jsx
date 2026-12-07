import { useCallback, useState } from "react";
import { apiClient } from "../api/apiClient.js";
import { searchBooks } from "../api/libraryApi.js";
import {
  AuthProvider,
  seededStudents,
  useAuth,
} from "../context/AuthContext.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { useDebounce } from "../hooks/useDebounce.js";
import { AsyncBoundary } from "../components/common/AsyncBoundary.jsx";
import { OfflineBanner } from "../components/common/OfflineBanner.jsx";
import { Banner } from "../components/common/index.jsx";
import { Button, Input, Select, Card } from "../components/ui/index.jsx";
import {
  Grid,
  PageContainer,
  PageHeader,
  Stack,
} from "../components/layout/index.jsx";

function Phase3Demo() {
  const { student, selectStudentById } = useAuth();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 350);

  const loadHealth = useCallback(() => apiClient.get("/api/health"), []);
  const loadBooks = useCallback(
    (options) => searchBooks({ q: debouncedQuery, page: 1 }, options),
    [debouncedQuery],
  );

  const health = useAsync(loadHealth);
  const books = useAsync(loadBooks, { immediate: true });

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Phase 3 · Async foundation"
        title="API state demonstration"
        description="Loading, success, empty, retry, timeout, and stale-search patterns."
      />

      <OfflineBanner />

      <Grid columns={2}>
        <Card>
          <Stack gap="3">
            <label htmlFor="demo-student">Mock student</label>
            <Select
              id="demo-student"
              value={student?.id || ""}
              onChange={(event) => selectStudentById(event.target.value)}
            >
              {seededStudents.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.name}
                </option>
              ))}
            </Select>
            {student ? (
              <p>
                {student.name} · Grade {student.gradeLevel} ·{" "}
                {student.readingLevel}
              </p>
            ) : null}
          </Stack>
        </Card>

        <Card>
          <AsyncBoundary
            status={health.status}
            data={health.data}
            error={health.error}
            retry={health.retry}
            isEmpty={() => false}
          >
            {(data) => (
              <Banner variant="success">API health: {data?.status}</Banner>
            )}
          </AsyncBoundary>
        </Card>
      </Grid>

      <Stack gap="3">
        <Input
          aria-label="Search sample books"
          placeholder="Try moon, fantasy, or an impossible title"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />

        <AsyncBoundary
          status={books.status}
          data={books.data}
          error={books.error}
          retry={books.retry}
          isEmpty={(data) => data?.data?.length === 0}
          emptyTitle="No books match"
          emptyChildren="Try another title or remove the search text."
          loadingLabel="Searching the library"
        >
          {(data) => (
            <Grid columns={2}>
              {data.data.map((book) => (
                <Card key={book.id} variant="flat">
                  <strong>{book.title}</strong>
                  <p>{book.author}</p>
                </Card>
              ))}
            </Grid>
          )}
        </AsyncBoundary>

        <Button
          variant="secondary"
          onClick={() => setQuery("this title should not exist")}
        >
          Try an empty search
        </Button>
      </Stack>
    </PageContainer>
  );
}

export default function Phase3DemoPage() {
  return (
    <AuthProvider>
      <Phase3Demo />
    </AuthProvider>
  );
}
