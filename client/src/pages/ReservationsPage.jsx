import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { cancelReservation, listReservations } from "../api/libraryApi.js";
import { seededStudents, useAuth } from "../context/AuthContext.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { AsyncBoundary } from "../components/common/AsyncBoundary.jsx";
import {
  ConfirmDialog,
  StatusBadge,
  useToast,
} from "../components/common/index.jsx";
import { OfflineBanner } from "../components/common/OfflineBanner.jsx";
import { Button, Card, Select } from "../components/ui/index.jsx";
import {
  PageContainer,
  PageHeader,
  Stack,
} from "../components/layout/index.jsx";
import "./reservations.css";

/** Lists and cancels the selected student's reservation requests. */
export default function ReservationsPage() {
  const { student, setStudent } = useAuth();
  const showToast = useToast();
  const [status, setStatus] = useState("");
  const [confirming, setConfirming] = useState(null);
  const [cancelIds, setCancelIds] = useState(() => new Set());

  const loadReservations = useCallback(
    (options) => listReservations(student?.id, status, options),
    [student?.id, status],
  );
  const reservations = useAsync(loadReservations);

  async function confirmCancel() {
    if (!confirming) return;
    const previous = reservations.data;
    setCancelIds((current) => new Set(current).add(confirming.id));

    try {
      await cancelReservation(confirming.id);
      showToast("Reservation cancelled.", "success");
      setConfirming(null);
      reservations.retry();
    } catch (error) {
      setCancelIds((current) => {
        const next = new Set(current);
        next.delete(confirming.id);
        return next;
      });
      showToast(error.message, "danger");
      setConfirming(null);
      if (previous) reservations.execute().catch(() => undefined);
    }
  }

  return (
    <PageContainer>
      <OfflineBanner />
      <PageHeader
        eyebrow="My library"
        title="My reservations"
        description={
          student ? `Viewing requests for ${student.name}` : "Select a student"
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
        aria-label="Filter reservation status"
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      >
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="ready">Ready</option>
        <option value="cancelled">Cancelled</option>
        <option value="fulfilled">Fulfilled</option>
        <option value="expired">Expired</option>
      </Select>

      <AsyncBoundary
        status={reservations.status}
        data={reservations.data}
        error={reservations.error}
        retry={reservations.retry}
        isEmpty={(data) => data?.data?.length === 0}
        emptyTitle="No reservations yet"
        emptyChildren="Browse the catalogue and reserve an available book."
      >
        {(response) => (
          <Stack gap="3" className="reservation-list">
            {response.data.map((reservation) => {
              const canCancel =
                reservation.status === "pending" ||
                reservation.status === "ready";
              const cancelling = cancelIds.has(reservation.id);
              return (
                <Card
                  as="article"
                  key={reservation.id}
                  className="reservation-card"
                >
                  <div>
                    <p className="reservation-card__eyebrow">
                      {reservation.book?.genre || "Library book"}
                    </p>
                    <h2>
                      <Link to={`/books/${reservation.bookId}`}>
                        {reservation.book?.title || "Unknown book"}
                      </Link>
                    </h2>
                    <p>
                      Requested{" "}
                      {new Date(reservation.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="reservation-card__actions">
                    <StatusBadge status={reservation.status} />
                    {canCancel ? (
                      <Button
                        variant="danger"
                        disabled={cancelling}
                        onClick={() => setConfirming(reservation)}
                      >
                        {cancelling ? "Cancelling…" : "Cancel"}
                      </Button>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </Stack>
        )}
      </AsyncBoundary>

      <ConfirmDialog
        open={Boolean(confirming)}
        onClose={() => setConfirming(null)}
        onConfirm={confirmCancel}
        title="Cancel this reservation?"
        confirmLabel="Cancel reservation"
      >
        {confirming?.book?.title
          ? `Your request for ${confirming.book.title} will be cancelled.`
          : "This reservation request will be cancelled."}
      </ConfirmDialog>
    </PageContainer>
  );
}
