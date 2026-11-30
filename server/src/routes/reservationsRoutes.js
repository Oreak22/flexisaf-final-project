const express = require("express");
const {
  createReservationsController,
} = require("../controllers/reservationsController");
const {
  validateRequest,
  validateIdParam,
  validateReservationBody,
  validateReservationsQuery,
} = require("../middleware/validateRequest");

/** Creates reservation list, request, and cancellation routes. */
function createReservationsRoutes(service) {
  const router = express.Router();
  const controller = createReservationsController(service);
  router.get("/", validateRequest(validateReservationsQuery), controller.list);
  router.post("/", validateRequest(validateReservationBody), controller.create);
  router.delete("/:id", validateRequest(validateIdParam()), controller.cancel);
  return router;
}

module.exports = { createReservationsRoutes };
