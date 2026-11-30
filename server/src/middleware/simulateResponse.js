const { AppError } = require("../utils/AppError");

/** Adds development-only latency or a controlled error using ?simulate=. */
function simulateResponse(req, _res, next) {
  if (process.env.NODE_ENV === "production") return next();

  if (req.query.simulate === "error") {
    return next(
      new AppError(500, "INTERNAL_ERROR", "A simulated server error occurred."),
    );
  }
  if (req.query.simulate === "slow") {
    const configuredDelay = Number(process.env.SIMULATED_LATENCY_MS);
    const delay =
      Number.isFinite(configuredDelay) && configuredDelay >= 0
        ? configuredDelay
        : 1000;
    return setTimeout(next, Math.min(delay, 10000));
  }
  return next();
}

module.exports = { simulateResponse };
