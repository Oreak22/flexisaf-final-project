import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { listLoans } from "../api/libraryApi.js";
import { seededStudents, useAuth } from "../context/AuthContext.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { AsyncBoundary } from "../components/common/AsyncBoundary.jsx";
import { OfflineBanner } from "../components/common/OfflineBanner.jsx";
import { StatusBadge } from "../components/common/index.jsx";
import { Card, Select } from "../components/ui/index.jsx";
import {
  PageContainer,
  PageHeader,
  Stack,
} from "../components/layout/index.jsx";
import "./history.css";

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : "—";
}

/** DueDateLabel renders an overdue or due-soon date with consistent meaning. */
function DueDateLabel({ loan }) {
  if (loan.returnedAt)
    return <span>Returned {formatDate(loan.returnedAt)}</span>;
  const due = new Date(loan.dueAt);
  const now = new Date();
  const days = Math.ceil((due - now) / 86400000);
  if (days < 0)
    return (
      <strong className="history-due history-due--danger">
        {Math.abs(days)} day(s) overdue
      </strong>
    );
  if (days <= 2)
    return (
      <strong className="history-due history-due--warning">
        Due {formatDate(loan.dueAt)}
      </strong>
    );
  return <span>Due {formatDate(loan.dueAt)}</span>;
}

/** Responsive borrowing history for the selected mock student. */
export default function HistoryPage() {
  const { student, setStudent } = useAuth();
  const [status, setStatus] = useState("");

  const loadLoans = useCallback(
    (options) => listLoans(student?.id, status, options),
    [student?.id, status],
  );
  const loans = useAsync(loadLoans);

  return (
    <PageContainer>
      <OfflineBanner />
      <PageHeader
        eyebrow="My library"
        title="Borrowing history"
        description={
          student ? `Viewing loans for ${student.name}` : "Select a student"
        }
        actions={
          <Select
            aria-label="Student"
            value={student?.id || ""}
            onChange={(event) => {
              const selected = seededStudents.find(
                (candidate) => candidate.id === event.target.value,
              );
              setStudent(selected || null);
            }}
          >
            {seededStudents.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.name}
              </option>
            ))}
          </Select>
        }
      />

      <Select
        aria-label="Filter loan status"
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      >
        <option value="">All loans</option>
        <option value="active">Active</option>
        <option value="returned">Returned</option>
        <option value="overdue">Overdue</option>
      </Select>

      <AsyncBoundary
        status={loans.status}
        data={loans.data}
        error={loans.error}
        retry={loans.retry}
        isEmpty={(data) => data?.data?.length === 0}
        emptyTitle="No books borrowed yet"
        emptyChildren="When a student borrows a book, it will appear here."
      >
        {(response) => (
          <>
            <div
              className="history-table"
              role="table"
              aria-label="Borrowing history"
            >
              <div className="history-table__head" role="row">
                <span role="columnheader">Book</span>
                <span role="columnheader">Borrowed</span>
                <span role="columnheader">Status</span>
                <span role="columnheader">Due / returned</span>
              </div>
              {response.data.map((loan) => (
                <Card as="div" key={loan.id} className="history-row" role="row">
                  <div role="cell" className="history-row__book">
                    <strong>
                      <Link to={`/books/${loan.bookId}`}>
                        {loan.book?.title || "Unknown book"}
                      </Link>
                    </strong>
                    <span>{loan.book?.author}</span>
                  </div>
                  <span role="cell">{formatDate(loan.borrowedAt)}</span>
                  <span role="cell">
                    <StatusBadge status={loan.status} />
                  </span>
                  <span role="cell">
                    <DueDateLabel loan={loan} />
                  </span>
                </Card>
              ))}
            </div>

            <Stack gap="3" className="history-mobile-list">
              {response.data.map((loan) => (
                <Card
                  as="article"
                  key={loan.id}
                  className="history-mobile-card"
                >
                  <strong>
                    <Link to={`/books/${loan.bookId}`}>
                      {loan.book?.title || "Unknown book"}
                    </Link>
                  </strong>
                  <span>{loan.book?.author}</span>
                  <StatusBadge status={loan.status} />
                  <DueDateLabel loan={loan} />
                  <span>Borrowed {formatDate(loan.borrowedAt)}</span>
                </Card>
              ))}
            </Stack>
          </>
        )}
      </AsyncBoundary>
    </PageContainer>
  );
}
