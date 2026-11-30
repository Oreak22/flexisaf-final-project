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

/** Builds an isolated API instance; inject clock and seed values in tests. */
function createApp({ clock = () => new Date(), seedData, idFactory } = {}) {
  const app = express();
  const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim());
  const repository = createInMemoryRepository({ clock, seedData });
  const service = createLibraryService({ repository, clock, idFactory });

  app.use(cors({ origin: allowedOrigins }));
  app.use(requestId);
  app.use(express.json({ limit: "1mb" }));
  app.use(simulateResponse);

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });
  app.use("/api/books", createBooksRoutes(service));
  app.use("/api/reservations", createReservationsRoutes(service));
  app.use("/api/students", createLoansRoutes(service));
  app.use("/api/students", createAlertsRoutes(service));
  app.use("/api/alerts", createAlertItemRoutes(service));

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
