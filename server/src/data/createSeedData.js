const books = require("./books.json");
const students = require("./students.json");
const loanSeeds = require("./loan-seeds.json");
const reservationSeeds = require("./reservation-seeds.json");

const DAY_MS = 24 * 60 * 60 * 1000;

function addDays(date, days) {
  return new Date(date.getTime() + days * DAY_MS).toISOString();
}

/** Builds fresh demo records with dates relative to the injected clock. */
function createSeedData(now = new Date()) {
  const loans = loanSeeds.map((seed) => {
    const dueAt = addDays(now, seed.dueInDays);
    const returnedAt =
      seed.returnedDaysAgo === undefined
        ? null
        : addDays(now, -seed.returnedDaysAgo);

    return {
      id: seed.id,
      studentId: seed.studentId,
      bookId: seed.bookId,
      borrowedAt: addDays(new Date(dueAt), -14),
      dueAt,
      returnedAt,
      status: returnedAt
        ? "returned"
        : seed.dueInDays < 0
          ? "overdue"
          : "active",
    };
  });

  const activeLoanCounts = new Map();
  for (const loan of loans) {
    if (!loan.returnedAt) {
      activeLoanCounts.set(
        loan.bookId,
        (activeLoanCounts.get(loan.bookId) || 0) + 1,
      );
    }
  }

  const seededBooks = books.map((book) => {
    const coverText = encodeURIComponent(book.title);
    return {
      ...book,
      coverUrl:
        book.coverUrl ||
        `https://placehold.co/600x900/2A4D7C/FFFFFF/png?text=${coverText}`,
      copiesAvailable: Math.max(
        0,
        book.copiesTotal - (activeLoanCounts.get(book.id) || 0),
      ),
    };
  });

  const reservations = reservationSeeds.map((seed) => {
    const createdAt = addDays(now, -seed.createdDaysAgo);
    return {
      id: seed.id,
      studentId: seed.studentId,
      bookId: seed.bookId,
      status: seed.status,
      createdAt,
      updatedAt: createdAt,
    };
  });

  const alerts = loans.flatMap((loan) => {
    if (loan.returnedAt) return [];
    const dueAt = new Date(loan.dueAt);
    const type =
      dueAt < now
        ? "overdue"
        : dueAt <= new Date(now.getTime() + 2 * DAY_MS)
          ? "due_soon"
          : null;
    if (!type) return [];
    const book = seededBooks.find((candidate) => candidate.id === loan.bookId);
    const message =
      type === "overdue"
        ? `${book.title} is overdue. Please return it to the library.`
        : `${book.title} is due soon. Please return it within two days.`;
    return [
      {
        id: `alert-${loan.id}`,
        studentId: loan.studentId,
        loanId: loan.id,
        type,
        message,
        readAt: null,
      },
    ];
  });

  return { books: seededBooks, students, loans, reservations, alerts };
}

module.exports = { createSeedData };
