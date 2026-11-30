const { createSeedData } = require("../data/createSeedData");

function clone(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

/** Creates an isolated in-memory repository backed by deterministic seed records. */
function createInMemoryRepository({ clock = () => new Date(), seedData } = {}) {
  const state = clone(seedData || createSeedData(clock()));
  const booksById = new Map(state.books.map((book) => [book.id, book]));
  const studentsById = new Map(
    state.students.map((student) => [student.id, student]),
  );
  const loansById = new Map(state.loans.map((loan) => [loan.id, loan]));
  const reservationsById = new Map(
    state.reservations.map((reservation) => [reservation.id, reservation]),
  );
  const alertsById = new Map(state.alerts.map((alert) => [alert.id, alert]));

  return {
    listBooks: () => clone([...booksById.values()]),
    findBook: (id) => clone(booksById.get(id)),
    findStudent: (id) => clone(studentsById.get(id)),
    addReservation: (reservation) => {
      reservationsById.set(reservation.id, clone(reservation));
      return clone(reservation);
    },
    findReservation: (id) => clone(reservationsById.get(id)),
    listReservations: (studentId) =>
      clone(
        [...reservationsById.values()].filter(
          (reservation) => reservation.studentId === studentId,
        ),
      ),
    updateReservation: (id, update) => {
      const reservation = reservationsById.get(id);
      if (!reservation) return undefined;
      const updated = { ...reservation, ...update };
      reservationsById.set(id, updated);
      return clone(updated);
    },
    listLoans: (studentId) =>
      clone(
        [...loansById.values()].filter((loan) => loan.studentId === studentId),
      ),
    listAlerts: (studentId) =>
      clone(
        [...alertsById.values()].filter(
          (alert) => alert.studentId === studentId,
        ),
      ),
    findAlert: (id) => clone(alertsById.get(id)),
    updateAlert: (id, update) => {
      const alert = alertsById.get(id);
      if (!alert) return undefined;
      const updated = { ...alert, ...update };
      alertsById.set(id, updated);
      return clone(updated);
    },
  };
}

module.exports = { createInMemoryRepository };
