const express = require("express");
const { createAlertsController } = require("../controllers/alertsController");
const {
  validateRequest,
  validateIdParam,
} = require("../middleware/validateRequest");

/** Creates student alerts and mark-as-read routes. */
function createAlertsRoutes(service) {
  const router = express.Router();
  const controller = createAlertsController(service);
  router.get(
    "/:id/alerts",
    validateRequest(validateIdParam()),
    controller.list,
  );
  return router;
}

/** Creates alert read-state routes. */
function createAlertItemRoutes(service) {
  const router = express.Router();
  const controller = createAlertsController(service);
  router.patch(
    "/:id/read",
    validateRequest(validateIdParam()),
    controller.markRead,
  );
  return router;
}

module.exports = { createAlertsRoutes, createAlertItemRoutes };
