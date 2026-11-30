const { AppError } = require("../utils/AppError");

/** Sends all failures through the standard public API error envelope. */
function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let apiError = error;
  if (error?.type === "entity.parse.failed") {
    apiError = new AppError(
      400,
      "VALIDATION_ERROR",
      "Request body must be valid JSON.",
    );
  } else if (!(error instanceof AppError)) {
    apiError = new AppError(
      500,
      "INTERNAL_ERROR",
      "Something went wrong. Please try again.",
    );
    if (
      process.env.NODE_ENV !== "production" &&
      process.env.NODE_ENV !== "test"
    ) {
      console.error("Unhandled API error", { requestId: req.requestId });
    }
  }

  return res.status(apiError.status).json({
    error: {
      code: apiError.code,
      message: apiError.message,
      details: apiError.details || {},
      requestId: req.requestId,
    },
  });
}

module.exports = { errorHandler };
