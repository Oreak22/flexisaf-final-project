const { AppError } = require("../utils/AppError");

/** Runs a request validator and forwards validation failures to the API handler. */
function validateRequest(validator) {
  return (req, _res, next) => {
    try {
      validator(req);
      next();
    } catch (error) {
      next(error);
    }
  };
}

function validationError(field, message) {
  throw new AppError(400, "VALIDATION_ERROR", message, { field });
}

function requiredString(value, field, { maxLength = 120 } = {}) {
  if (typeof value !== "string" || value.trim().length === 0) {
    validationError(field, `${field} is required.`);
  }
  const normalized = value.trim();
  if (normalized.length > maxLength) {
    validationError(
      field,
      `${field} must be ${maxLength} characters or fewer.`,
    );
  }
  return normalized;
}

function validateIdParam(paramName = "id") {
  return (req) => {
    const id = requiredString(req.params[paramName], paramName, {
      maxLength: 80,
    });
    if (!/^[a-zA-Z0-9-]+$/.test(id))
      validationError(paramName, `${paramName} has an invalid format.`);
    req.params[paramName] = id;
  };
}

const readingLevels = new Set([
  "beginner",
  "developing",
  "intermediate",
  "advanced",
]);
const loanStatuses = new Set(["active", "returned", "overdue"]);
const reservationStatuses = new Set([
  "pending",
  "ready",
  "cancelled",
  "fulfilled",
  "expired",
]);

function validateBookSearch(req) {
  const { q, genre, level, available, page } = req.query;
  if (q !== undefined && (typeof q !== "string" || q.length > 120)) {
    validationError("q", "q must be 120 characters or fewer.");
  }
  if (genre !== undefined && typeof genre !== "string") {
    validationError("genre", "genre must be a single text value.");
  }
  if (genre !== undefined && genre.length > 60) {
    validationError("genre", "genre must be 60 characters or fewer.");
  }
  if (level !== undefined) {
    const normalizedLevel = requiredString(level, "level", {
      maxLength: 30,
    }).toLowerCase();
    if (!readingLevels.has(normalizedLevel)) {
      validationError(
        "level",
        "level must be beginner, developing, intermediate, or advanced.",
      );
    }
  }
  if (available !== undefined && !["true", "false"].includes(available)) {
    validationError("available", "available must be true or false.");
  }
  if (
    page !== undefined &&
    (!/^\d+$/.test(page) ||
      !Number.isSafeInteger(Number(page)) ||
      Number(page) < 1)
  ) {
    validationError("page", "page must be a positive integer.");
  }
}

function validateReservationBody(req) {
  const studentId = requiredString(req.body?.studentId, "studentId", {
    maxLength: 80,
  });
  const bookId = requiredString(req.body?.bookId, "bookId", { maxLength: 80 });
  if (!/^[a-zA-Z0-9-]+$/.test(studentId))
    validationError("studentId", "studentId has an invalid format.");
  if (!/^[a-zA-Z0-9-]+$/.test(bookId))
    validationError("bookId", "bookId has an invalid format.");
  req.body.studentId = studentId;
  req.body.bookId = bookId;
}

function validateReservationsQuery(req) {
  requiredString(req.query.studentId, "studentId", { maxLength: 80 });
  if (req.query.status !== undefined) {
    const status = requiredString(req.query.status, "status", {
      maxLength: 30,
    }).toLowerCase();
    if (!reservationStatuses.has(status))
      validationError("status", "status is not a reservation status.");
  }
}

function validateLoanQuery(req) {
  if (req.query.status !== undefined) {
    const status = requiredString(req.query.status, "status", {
      maxLength: 30,
    }).toLowerCase();
    if (!loanStatuses.has(status))
      validationError("status", "status must be active, returned, or overdue.");
  }
}

module.exports = {
  validateRequest,
  validateIdParam,
  validateBookSearch,
  validateReservationBody,
  validateReservationsQuery,
  validateLoanQuery,
  requiredString,
};
