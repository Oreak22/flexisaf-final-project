const cors = require("cors");
const express = require("express");
const {
  createAlertItemRoutes,
  createAlertsRoutes,
} = require("./routes/alertsRoutes");
const { createBooksRoutes } = require("./routes/booksRoutes");
const { createLoansRoutes } = require("./routes/loansRoutes");
const { createReservationsRoutes } = require("./routes/reservationsRoutes");
const { errorHandler } = require("./middleware/errorHandler");
const { requestId } = require("./middleware/requestId");
const { simulateResponse } = require("./middleware/simulateResponse");
const {
  createInMemoryRepository,
} = require("./repositories/inMemoryRepository");
const { createLibraryService } = require("./services/libraryService");
const { AppError } = require("./utils/AppError");
const { createSuggestionsRoutes } = require("./routes/suggestionsRoutes");
const { createSuggestionDraft } = require("./services/geminiSuggestionService");
const { createApiRateLimit } = require("./middleware/rateLimit");

/** Builds an isolated API instance; inject clock and seed values in tests. */
function createApp({ clock = () => new Date(), seedData, idFactory } = {}) {
  const app = express();
  const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .concat(
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : null,
    )
    .filter(Boolean);
  const repository = createInMemoryRepository({ clock, seedData });
  const service = createLibraryService({ repository, clock, idFactory });

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error("Origin is not allowed by CORS policy"));
      },
    }),
  );
  app.use(requestId);
  app.use((_request, response, next) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("X-Frame-Options", "DENY");
    response.setHeader("Referrer-Policy", "no-referrer");
    response.setHeader(
      "Permissions-Policy",
      "geolocation=(), microphone=(), camera=()",
    );
    next();
  });
  app.use(express.json({ limit: "64kb" }));
  app.use(createApiRateLimit({ windowMs: 15 * 60 * 1000, max: 300 }));
  app.use(simulateResponse);

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });
  app.use("/api/books", createBooksRoutes(service));
  app.use("/api/reservations", createReservationsRoutes(service));
  app.use("/api/students", createLoansRoutes(service));
  app.use("/api/students", createAlertsRoutes(service));
  app.use("/api/alerts", createAlertItemRoutes(service));
  app.use(
    "/api/suggestions",
    createSuggestionsRoutes({
      createDraft: async ({ bookId, studentId }) => {
        const sourceBook = repository.findBook(bookId);
        const student = repository.findStudent(studentId);
        if (!sourceBook)
          throw new AppError(404, "NOT_FOUND", "Book was not found.");
        if (!student)
          throw new AppError(404, "NOT_FOUND", "Student was not found.");
        return createSuggestionDraft({
          sourceBook,
          student,
          catalogue: repository.listBooks(),
        });
      },
    }),
  );

  app.use((_req, _res, next) =>
    next(
      new AppError(404, "NOT_FOUND", "The requested endpoint was not found."),
    ),
  );
  app.use(errorHandler);
  app.locals.repository = repository;
  app.locals.service = service;
  return app;
}

const app = createApp();
app.createApp = createApp;

module.exports = app;
