const { randomUUID } = require("node:crypto");
const { AppError } = require("../utils/AppError");

const PAGE_SIZE = 10;
const ACTIVE_RESERVATION_STATUSES = new Set(["pending", "ready"]);

function matchesText(value, query) {
  return String(value || "")
    .toLowerCase()
    .includes(query);
}

function currentLoanStatus(loan, now) {
  if (loan.returnedAt) return "returned";
  const dueAt = new Date(loan.dueAt);
  const endOfDueDay = new Date(dueAt);
  endOfDueDay.setHours(23, 59, 59, 999);
  return endOfDueDay < now ? "overdue" : "active";
}

/** Business rules for catalogue, reservation, loan, and alert endpoints. */
function createLibraryService({
  repository,
  clock = () => new Date(),
  idFactory = randomUUID,
}) {
  function requireStudent(studentId) {
    const student = repository.findStudent(studentId);
    if (!student)
      throw new AppError(404, "NOT_FOUND", "Student was not found.");
    return student;
  }

  function requireBook(bookId) {
    const book = repository.findBook(bookId);
    if (!book) throw new AppError(404, "NOT_FOUND", "Book was not found.");
    return book;
  }

  return {
    listBooks({ q = "", genre, level, available, page = 1 }) {
      const query = q.trim().toLowerCase();
      const filtered = repository.listBooks().filter((book) => {
        const textMatches =
          !query ||
          [
            book.title,
            book.author,
            book.genre,
            book.summary,
            ...book.themes,
          ].some((value) => matchesText(value, query));
        const genreMatches =
          !genre || book.genre.toLowerCase() === genre.toLowerCase();
        const levelMatches =
          !level || book.readingLevel === level.toLowerCase();
        const availabilityMatches =
          available === undefined ||
          (available ? book.copiesAvailable > 0 : book.copiesAvailable === 0);
        return (
          textMatches && genreMatches && levelMatches && availabilityMatches
        );
      });

      const total = filtered.length;
      const pageCount = Math.ceil(total / PAGE_SIZE);
      const offset = (page - 1) * PAGE_SIZE;
      return {
        data: filtered.slice(offset, offset + PAGE_SIZE),
        pagination: { page, pageSize: PAGE_SIZE, total, totalPages: pageCount },
      };
    },

    getBook(bookId) {
      return requireBook(bookId);
    },

    createReservation({ studentId, bookId }) {
      requireStudent(studentId);
      const book = requireBook(bookId);
      const existing = repository
        .listReservations(studentId)
        .find(
          (reservation) =>
            reservation.bookId === bookId &&
            ACTIVE_RESERVATION_STATUSES.has(reservation.status),
        );
      if (existing) {
        throw new AppError(
          409,
          "DUPLICATE_RESERVATION",
          "You already have an active request for this book.",
        );
      }
      if (book.copiesAvailable < 1) {
        throw new AppError(
          409,
          "BOOK_UNAVAILABLE",
          "All copies are currently on loan.",
        );
      }

      const now = clock().toISOString();
      return repository.addReservation({
        id: `reservation-${idFactory()}`,
        studentId,
        bookId,
        status: "pending",
        createdAt: now,
        updatedAt: now,
      });
    },

    listReservations(studentId, status) {
      requireStudent(studentId);
      return repository
        .listReservations(studentId)
        .filter((reservation) => !status || reservation.status === status)
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
        .map((reservation) => ({
          ...reservation,
          book: repository.findBook(reservation.bookId),
        }));
    },

    cancelReservation(reservationId) {
      const reservation = repository.findReservation(reservationId);
      if (!reservation)
        throw new AppError(404, "NOT_FOUND", "Reservation was not found.");
      if (!ACTIVE_RESERVATION_STATUSES.has(reservation.status))
        return reservation;
      return repository.updateReservation(reservationId, {
        status: "cancelled",
        updatedAt: clock().toISOString(),
      });
    },

    listLoans(studentId, status) {
      requireStudent(studentId);
      const now = clock();
      return repository
        .listLoans(studentId)
        .map((loan) => ({
          ...loan,
          status: currentLoanStatus(loan, now),
          book: repository.findBook(loan.bookId),
        }))
        .filter((loan) => !status || loan.status === status)
        .sort((left, right) => right.borrowedAt.localeCompare(left.borrowedAt));
    },

    listAlerts(studentId) {
      requireStudent(studentId);
      const priority = { overdue: 0, due_soon: 1 };
      return repository.listAlerts(studentId).sort((left, right) => {
        const typeDifference =
          (priority[left.type] ?? 2) - (priority[right.type] ?? 2);
        return typeDifference || left.message.localeCompare(right.message);
      });
    },

    markAlertRead(alertId) {
      const alert = repository.findAlert(alertId);
      if (!alert) throw new AppError(404, "NOT_FOUND", "Alert was not found.");
      if (alert.readAt) return alert;
      return repository.updateAlert(alertId, { readAt: clock().toISOString() });
    },
  };
}

module.exports = { createLibraryService, PAGE_SIZE };
