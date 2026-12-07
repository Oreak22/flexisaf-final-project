const { rateLimit } = require("express-rate-limit");
const { AppError } = require("../utils/AppError");

function createApiRateLimit({ windowMs, max } = {}) {
  return rateLimit({
    windowMs: windowMs || 15 * 60 * 1000,
    max: max || 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: (request) =>
      request.method === "GET" && request.path === "/api/health",
    handler: (_request, _response, next) => {
      next(
        new AppError(
          429,
          "RATE_LIMITED",
          "Too many requests. Please wait a moment and try again.",
        ),
      );
    },
  });
}

module.exports = { createApiRateLimit };
