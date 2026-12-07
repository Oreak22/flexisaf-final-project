import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { getBook } from "../api/libraryApi.js";
import { useAsync } from "../hooks/useAsync.js";
import { AsyncBoundary } from "../components/common/AsyncBoundary.jsx";
import { OfflineBanner } from "../components/common/OfflineBanner.jsx";
import { Badge, Card } from "../components/ui/index.jsx";
import ReserveButton from "../features/reservations/ReserveButton.jsx";
import SuggestionDraftEditor from "../features/ai-suggestions/SuggestionDraftEditor.jsx";
import { PageContainer, PageHeader } from "../components/layout/index.jsx";
import "./search.css";
import "./reservations.css";

/** Displays a single catalogue record and availability. */
export default function BookDetailPage() {
  const { bookId } = useParams();
  const loadBook = useCallback((options) => getBook(bookId, options), [bookId]);
  const bookRequest = useAsync(loadBook);

  return (
    <PageContainer>
      <OfflineBanner />
      <PageHeader
        eyebrow="Book details"
        title="Catalogue record"
        actions={
          <Link className="book-back-link" to="/books">
            ← Back to search
          </Link>
        }
      />
      <AsyncBoundary
        status={bookRequest.status}
        data={bookRequest.data}
        error={bookRequest.error}
        retry={bookRequest.retry}
        isEmpty={(data) => !data?.data}
        emptyTitle="Book not found"
      >
        {(response) => {
          const book = response.data;
          return (
            <article className="book-detail">
              <div className="book-detail__main">
                <Card as="div" variant="flat" className="book-detail__visual">
                  <div
                    className="book-detail__cover"
                    aria-label={`Cover placeholder for ${book.title}`}
                    role="img"
                  >
                    {book.coverUrl ? (
                      <img
                        src={book.coverUrl}
                        alt={`Cover of ${book.title}`}
                        loading="eager"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : null}
                    <span aria-hidden="true">{book.title.slice(0, 1)}</span>
                  </div>
                </Card>

                <div className="book-detail__content">
                  <div className="book-detail__title-block">
                    <Badge variant="neutral">{book.genre}</Badge>
                    <h1>{book.title}</h1>
                    <p className="book-detail__author">by {book.author}</p>
                  </div>

                  <section
                    className="book-detail__summary"
                    aria-labelledby="summary-title"
                  >
                    <h2 id="summary-title">About this book</h2>
                    <p>{book.summary}</p>
                  </section>

                  <dl className="book-detail__meta">
                    <div>
                      <dt>Reading level</dt>
                      <dd>{book.readingLevel}</dd>
                    </div>
                    <div>
                      <dt>ISBN</dt>
                      <dd>{book.isbn}</dd>
                    </div>
                    <div>
                      <dt>Themes</dt>
                      <dd>{book.themes.join(", ")}</dd>
                    </div>
                  </dl>
                </div>

                <Card as="aside" className="book-detail__action-panel">
                  <div className="book-detail__availability">
                    <Badge
                      variant={book.copiesAvailable > 0 ? "success" : "danger"}
                    >
                      {book.copiesAvailable > 0 ? "Available" : "Unavailable"}
                    </Badge>
                    <p>
                      <strong>{book.copiesAvailable}</strong> of{" "}
                      {book.copiesTotal} copies available
                    </p>
                  </div>
                  <ReserveButton
                    bookId={book.id}
                    copiesAvailable={book.copiesAvailable}
                  />
                </Card>
              </div>

              <SuggestionDraftEditor bookId={book.id} />
            </article>
          );
        }}
      </AsyncBoundary>
    </PageContainer>
  );
}
