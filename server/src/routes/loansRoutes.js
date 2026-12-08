const express = require("express");
const { createLoansController } = require("../controllers/loansController");
const {
  validateRequest,
  validateIdParam,
  validateLoanQuery,
} = require("../middleware/validateRequest");

/** Creates student borrowing-history routes. */
function createLoansRoutes(service) {
  const router = express.Router();
  const controller = createLoansController(service);
  router.get(
    "/:id/loans",
    validateRequest(validateIdParam()),
    validateRequest(validateLoanQuery),
    controller.list,
  );
  return router;
}

module.exports = { createLoansRoutes };
