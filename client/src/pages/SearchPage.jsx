import { useCallback, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { searchBooks } from "../api/libraryApi.js";
import { useAsync } from "../hooks/useAsync.js";
import { useDebounce } from "../hooks/useDebounce.js";
import { AsyncBoundary } from "../components/common/AsyncBoundary.jsx";
import { OfflineBanner } from "../components/common/OfflineBanner.jsx";
import { FilterPanel } from "../components/common/index.jsx";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Input,
  Select,
} from "../components/ui/index.jsx";
import {
  Grid,
  PageContainer,
  PageHeader,
} from "../components/layout/index.jsx";
import "./search.css";

/** Searches and filters the seeded catalogue. */
export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [genre, setGenre] = useState(searchParams.get("genre") || "");
  const [level, setLevel] = useState(searchParams.get("level") || "");
  const [available, setAvailable] = useState(
    searchParams.get("available") === "true",
  );
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const debouncedQuery = useDebounce(query, 350);

  const loadBooks = useCallback(
    (options) =>
      searchBooks(
        {
          q: debouncedQuery,
          genre,
          level,
          available: available ? true : undefined,
          page,
        },
        options,
      ),
    [debouncedQuery, genre, level, available, page],
  );
  const books = useAsync(loadBooks);

  function updateUrl(nextPage = page, overrides = {}) {
    const next = new URLSearchParams();
    const nextQuery = overrides.q ?? query;
    const nextGenre = overrides.genre ?? genre;
    const nextLevel = overrides.level ?? level;
    const nextAvailable = overrides.available ?? available;
    if (nextQuery) next.set("q", nextQuery);
    if (nextGenre) next.set("genre", nextGenre);
    if (nextLevel) next.set("level", nextLevel);
    if (nextAvailable) next.set("available", "true");
    if (nextPage > 1) next.set("page", String(nextPage));
    setSearchParams(next);
  }

  function changeFilter(setter, value, key) {
    setter(value);
    setPage(1);
    updateUrl(1, { [key]: value });
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Library catalogue"
        title="Find your next book"
        description="Search by title, author, theme, or reading level."
      />
      <OfflineBanner />

      <div className="search-toolbar">
        <label className="search-toolbar__field">
          <span className="ui-visually-hidden">Search the catalogue</span>
          <Input
            aria-label="Search the catalogue"
            placeholder="Search title, author, or theme"
            value={query}
            onChange={(event) => {
              const nextQuery = event.target.value;
              setQuery(nextQuery);
              setPage(1);
              updateUrl(1, { q: nextQuery });
            }}
          />
        </label>

        <FilterPanel defaultOpen title="Filters">
          <div className="search-filters">
            <Select
              aria-label="Genre"
              value={genre}
              onChange={(event) =>
                changeFilter(setGenre, event.target.value, "genre")
              }
            >
              <option value="">All genres</option>
              {[
                "Fantasy",
                "Science Fiction",
                "Mystery",
                "Adventure",
                "History",
                "Biography",
                "Poetry",
                "Nature",
              ].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
            <Select
              aria-label="Reading level"
              value={level}
              onChange={(event) =>
                changeFilter(setLevel, event.target.value, "level")
              }
            >
              <option value="">All reading levels</option>
              <option value="beginner">Beginner</option>
              <option value="developing">Developing</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </Select>
            <Checkbox
              label="Available now"
              checked={available}
              onChange={(event) =>
                changeFilter(setAvailable, event.target.checked, "available")
              }
            />
            <Button
              variant="ghost"
              onClick={() => {
                setQuery("");
                setGenre("");
                setLevel("");
                setAvailable(false);
                setPage(1);
                setSearchParams({});
              }}
            >
              Clear
            </Button>
          </div>
        </FilterPanel>
      </div>

      <AsyncBoundary
        status={books.status}
        data={books.data}
        error={books.error}
        retry={books.retry}
        isEmpty={(data) => data?.data?.length === 0}
        emptyTitle="No matching books"
        emptyChildren="Try another search or remove one of the filters."
        loadingLabel="Searching the catalogue"
      >
        {(data) => (
          <>
            <p className="search-results-count">
              {data.pagination.total} books found
            </p>
            <Grid columns={3} className="book-grid">
              {data.data.map((book) => (
                <Card
                  as="article"
                  key={book.id}
                  variant="interactive"
                  className="book-card"
                >
                  <Link className="book-card__link" to={`/books/${book.id}`}>
                    <div className="book-card__cover">
                      {book.coverUrl ? (
                        <img
                          src={book.coverUrl}
                          alt=""
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : null}
                      <span aria-hidden="true">{book.title.slice(0, 1)}</span>
                    </div>
                    <div className="book-card__body">
                      <Badge variant="neutral">{book.genre}</Badge>
                      <h2>{book.title}</h2>
                      <p>by {book.author}</p>
                      <Badge
                        variant={
                          book.copiesAvailable > 0 ? "success" : "danger"
                        }
                      >
                        {book.copiesAvailable > 0
                          ? `${book.copiesAvailable} available`
                          : "On loan"}
                      </Badge>
                    </div>
                  </Link>
                </Card>
              ))}
            </Grid>

            {data.pagination.totalPages > 1 ? (
              <nav className="search-pagination" aria-label="Search pages">
                <Button
                  variant="ghost"
                  disabled={page <= 1}
                  onClick={() => {
                    const next = page - 1;
                    setPage(next);
                    updateUrl(next);
                  }}
                >
                  Previous
                </Button>
                <span>
                  Page {page} of {data.pagination.totalPages}
                </span>
                <Button
                  variant="ghost"
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => {
                    const next = page + 1;
                    setPage(next);
                    updateUrl(next);
                  }}
                >
                  Next
                </Button>
              </nav>
            ) : null}
          </>
        )}
      </AsyncBoundary>
    </PageContainer>
  );
}
