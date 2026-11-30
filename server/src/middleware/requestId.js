const { randomUUID } = require("node:crypto");

/** Assigns a trace ID to each request and exposes it to clients. */
function requestId(req, res, next) {
  req.requestId = randomUUID();
  res.setHeader("X-Request-Id", req.requestId);
  next();
}

module.exports = { requestId };
