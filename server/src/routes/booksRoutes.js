const express = require("express");
const { createBooksController } = require("../controllers/booksController");
const {
  validateRequest,
  validateIdParam,
  validateBookSearch,
} = require("../middleware/validateRequest");

/** Creates catalogue search and detail routes. */
function createBooksRoutes(service) {
  const router = express.Router();
  const controller = createBooksController(service);
  router.get("/", validateRequest(validateBookSearch), controller.list);
  router.get("/:id", validateRequest(validateIdParam()), controller.get);
  return router;
}

module.exports = { createBooksRoutes };
