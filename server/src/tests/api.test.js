const request = require("supertest");
const baseApp = require("../app");

const NOW = new Date("2026-01-15T12:00:00.000Z");

function createTestApp() {
  return baseApp.createApp({
    clock: () => new Date(NOW),
    idFactory: () => "test-id",
  });
}

function expectApiError(response, status, code) {
  expect(response.status).toBe(status);
  expect(response.body.error).toMatchObject({
    code,
    message: expect.any(String),
    details: expect.any(Object),
    requestId: expect.any(String),
  });
  expect(response.headers["x-request-id"]).toBe(response.body.error.requestId);
}

describe("school library API", () => {
  let app;

  beforeEach(() => {
    app = createTestApp();
  });

  describe("GET /api/health", () => {
    it("returns a health response and a request ID", async () => {
      const response = await request(app).get("/api/health");

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ status: "ok" });
      expect(response.headers["x-request-id"]).toBeTruthy();
    });
  });

  describe("GET /api/books", () => {
    it("searches the 50-book catalogue and returns pagination metadata", async () => {
      const response = await request(app).get("/api/books?q=moon&page=1");

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(
        response.body.data.every((book) =>
          /moon/i.test(`${book.title} ${book.summary}`),
        ),
      ).toBe(true);
      expect(response.body.pagination).toEqual({
        page: 1,
        pageSize: 10,
        total: response.body.pagination.total,
        totalPages: 1,
      });
      expect(response.body.pagination.total).toBe(response.body.data.length);
    });

    it("filters by genre, reading level, and availability", async () => {
      const response = await request(app).get(
        "/api/books?genre=Fantasy&level=beginner&available=true",
      );
      const unavailable = await request(app).get("/api/books?available=false");

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.data.every((book) => book.genre === "Fantasy")).toBe(
        true,
      );
      expect(
        response.body.data.every((book) => book.readingLevel === "beginner"),
      ).toBe(true);
      expect(response.body.data.every((book) => book.copiesAvailable > 0)).toBe(
        true,
      );
      expect(unavailable.body.data.map((book) => book.id)).toEqual([
        "book-001",
      ]);
    });

    it("accepts an empty search, pages the catalogue, and returns empty pages", async () => {
      const firstPage = await request(app).get("/api/books?q=&page=1");
      const lastPage = await request(app).get("/api/books?page=5");
      const beyondLastPage = await request(app).get("/api/books?page=6");

      expect(firstPage.body.pagination.total).toBe(50);
      expect(firstPage.body.data).toHaveLength(10);
      expect(lastPage.body.data).toHaveLength(10);
      expect(beyondLastPage.body.data).toEqual([]);
      expect(beyondLastPage.body.pagination.totalPages).toBe(5);
    });

    it("rejects invalid page, availability, and reading-level values", async () => {
      const invalidPage = await request(app).get("/api/books?page=0");
      const invalidAvailability = await request(app).get(
        "/api/books?available=yes",
      );
      const invalidLevel = await request(app).get("/api/books?level=expert");
      const unsafePage = await request(app).get(
        "/api/books?page=9007199254740992",
      );

      expectApiError(invalidPage, 400, "VALIDATION_ERROR");
      expectApiError(invalidAvailability, 400, "VALIDATION_ERROR");
      expectApiError(invalidLevel, 400, "VALIDATION_ERROR");
      expectApiError(unsafePage, 400, "VALIDATION_ERROR");
    });
  });

  describe("GET /api/books/:id", () => {
    it("returns a catalogue book by ID", async () => {
      const response = await request(app).get("/api/books/book-050");

      expect(response.status).toBe(200);
      expect(response.body.data).toMatchObject({
        id: "book-050",
        title: "The Star Collector's Notebook",
        copiesTotal: 4,
        copiesAvailable: 4,
      });
    });

    it("returns a standard not-found error for an unknown book", async () => {
      const response = await request(app).get("/api/books/book-999");
      expectApiError(response, 404, "NOT_FOUND");
    });

    it("validates malformed book IDs", async () => {
      const response = await request(app).get("/api/books/%20");
      expectApiError(response, 400, "VALIDATION_ERROR");
    });
  });

  describe("POST /api/reservations", () => {
    it("creates a pending reservation with injected timestamps", async () => {
      const response = await request(app)
        .post("/api/reservations")
        .send({ studentId: "student-001", bookId: "book-050" });

      expect(response.status).toBe(201);
      expect(response.body.data).toMatchObject({
        id: "reservation-test-id",
        studentId: "student-001",
        bookId: "book-050",
        status: "pending",
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
      });
    });

    it("validates required reservation fields", async () => {
      const response = await request(app)
        .post("/api/reservations")
        .send({ bookId: "book-050" });
      expectApiError(response, 400, "VALIDATION_ERROR");
      expect(response.body.error.details.field).toBe("studentId");
    });

    it("returns a conflict when a student already has an active request", async () => {
      const response = await request(app)
        .post("/api/reservations")
        .send({ studentId: "student-001", bookId: "book-001" });
      expectApiError(response, 409, "DUPLICATE_RESERVATION");
    });

    it("returns a conflict when every copy is on loan", async () => {
      const response = await request(app)
        .post("/api/reservations")
        .send({ studentId: "student-002", bookId: "book-001" });
      expectApiError(response, 409, "BOOK_UNAVAILABLE");
    });

    it("returns not found for an unknown student or book", async () => {
      const unknownStudent = await request(app)
        .post("/api/reservations")
        .send({ studentId: "student-999", bookId: "book-050" });
      const unknownBook = await request(app)
        .post("/api/reservations")
        .send({ studentId: "student-001", bookId: "book-999" });

      expectApiError(unknownStudent, 404, "NOT_FOUND");
      expectApiError(unknownBook, 404, "NOT_FOUND");
    });
  });

  describe("GET /api/reservations", () => {
    it("lists a student reservations with book details and supports a status filter", async () => {
      const response = await request(app).get(
        "/api/reservations?studentId=student-001",
      );
      const pending = await request(app).get(
        "/api/reservations?studentId=student-002&status=ready",
      );

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].book.title).toBe("The Lantern Map");
      expect(pending.body.data.map((item) => item.status)).toEqual(["ready"]);
    });

    it("requires a student ID and returns not found for unknown students", async () => {
      const missing = await request(app).get("/api/reservations");
      const unknown = await request(app).get(
        "/api/reservations?studentId=student-999",
      );

      expectApiError(missing, 400, "VALIDATION_ERROR");
      expectApiError(unknown, 404, "NOT_FOUND");
    });
  });

  describe("DELETE /api/reservations/:id", () => {
    it("cancels an active reservation and is safe to repeat", async () => {
      const first = await request(app).delete(
        "/api/reservations/reservation-003",
      );
      const second = await request(app).delete(
        "/api/reservations/reservation-003",
      );

      expect(first.status).toBe(200);
      expect(first.body.data.status).toBe("cancelled");
      expect(second.body.data.status).toBe("cancelled");
      expect(second.body.data.updatedAt).toBe(first.body.data.updatedAt);
    });

    it("returns not found for an unknown reservation", async () => {
      const response = await request(app).delete(
        "/api/reservations/reservation-999",
      );
      expectApiError(response, 404, "NOT_FOUND");
    });
  });

  describe("GET /api/students/:id/loans", () => {
    it("lists current and returned loans with current status", async () => {
      const response = await request(app).get(
        "/api/students/student-001/loans",
      );

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(3);
      expect(response.body.data.map((loan) => loan.status).sort()).toEqual([
        "active",
        "overdue",
        "returned",
      ]);
      expect(response.body.data.every((loan) => loan.book.title)).toBe(true);
    });

    it("filters loan history and validates status", async () => {
      const overdue = await request(app).get(
        "/api/students/student-001/loans?status=overdue",
      );
      const invalid = await request(app).get(
        "/api/students/student-001/loans?status=waiting",
      );

      expect(overdue.body.data.map((loan) => loan.id)).toEqual(["loan-001"]);
      expectApiError(invalid, 400, "VALIDATION_ERROR");
    });

    it("returns not found for an unknown student", async () => {
      const response = await request(app).get(
        "/api/students/student-999/loans",
      );
      expectApiError(response, 404, "NOT_FOUND");
    });
  });

  describe("GET /api/students/:id/alerts", () => {
    it("lists overdue and due-soon alerts", async () => {
      const response = await request(app).get(
        "/api/students/student-001/alerts",
      );

      expect(response.status).toBe(200);
      expect(response.body.data.map((alert) => alert.type).sort()).toEqual([
        "due_soon",
        "overdue",
      ]);
      expect(response.body.data.every((alert) => alert.readAt === null)).toBe(
        true,
      );
    });

    it("returns not found for an unknown student", async () => {
      const response = await request(app).get(
        "/api/students/student-999/alerts",
      );
      expectApiError(response, 404, "NOT_FOUND");
    });
  });

  describe("PATCH /api/alerts/:id/read", () => {
    it("marks an alert read and keeps the timestamp on repeated requests", async () => {
      const first = await request(app).patch("/api/alerts/alert-loan-002/read");
      const second = await request(app).patch(
        "/api/alerts/alert-loan-002/read",
      );

      expect(first.status).toBe(200);
      expect(first.body.data.readAt).toBe(NOW.toISOString());
      expect(second.body.data.readAt).toBe(first.body.data.readAt);
    });

    it("returns not found for an unknown alert", async () => {
      const response = await request(app).patch(
        "/api/alerts/alert-unknown/read",
      );
      expectApiError(response, 404, "NOT_FOUND");
    });
  });

  describe("development simulation and common errors", () => {
    it("returns the standard error envelope for a simulated failure", async () => {
      const response = await request(app).get("/api/health?simulate=error");
      expectApiError(response, 500, "INTERNAL_ERROR");
    });

    it("supports a zero-delay simulated slow response", async () => {
      const previousDelay = process.env.SIMULATED_LATENCY_MS;
      process.env.SIMULATED_LATENCY_MS = "0";
      try {
        const response = await request(app).get("/api/health?simulate=slow");
        expect(response.status).toBe(200);
      } finally {
        if (previousDelay === undefined)
          delete process.env.SIMULATED_LATENCY_MS;
        else process.env.SIMULATED_LATENCY_MS = previousDelay;
      }
    });

    it("maps unexpected failures to a generic error without exposing internals", async () => {
      app.locals.service.getBook = () => {
        throw new Error("private database detail");
      };
      const response = await request(app).get("/api/books/book-050");

      expectApiError(response, 500, "INTERNAL_ERROR");
      expect(response.body.error.message).not.toContain(
        "private database detail",
      );
    });

    it("ignores simulation query parameters in production", async () => {
      const previousEnvironment = process.env.NODE_ENV;
      process.env.NODE_ENV = "production";
      try {
        const response = await request(app).get("/api/health?simulate=error");
        expect(response.status).toBe(200);
      } finally {
        if (previousEnvironment === undefined) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = previousEnvironment;
      }
    });

    it("normalizes malformed JSON and unknown endpoints", async () => {
      const malformed = await request(app)
        .post("/api/reservations")
        .set("Content-Type", "application/json")
        .send("{bad json");
      const missingRoute = await request(app).get("/api/not-a-route");

      expectApiError(malformed, 400, "VALIDATION_ERROR");
      expectApiError(missingRoute, 404, "NOT_FOUND");
    });
  });
});
