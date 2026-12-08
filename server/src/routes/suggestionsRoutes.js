const express = require("express");
const { AppError } = require("../utils/AppError");
const { validateRequest } = require("../middleware/validateRequest");

function validateSuggestionBody(req) {
  const { bookId, studentId } = req.body || {};
  if (
    typeof bookId !== "string" ||
    typeof studentId !== "string" ||
    !bookId.trim() ||
    !studentId.trim()
  ) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "bookId and studentId are required text values.",
    );
  }

  if (!/^[a-zA-Z0-9-]+$/.test(bookId)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "bookId has an invalid format.",
      {
        field: "bookId",
      },
    );
  }
  if (!/^[a-zA-Z0-9-]+$/.test(studentId)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "studentId has an invalid format.",
      { field: "studentId" },
    );
  }
  req.body.bookId = bookId.trim();
  req.body.studentId = studentId.trim();
}

/** Creates the AI/rule-based suggestion route around an injected service. */
function createSuggestionsRoutes(suggestionService) {
  const router = express.Router();

  router.post(
    "/",
    validateRequest(validateSuggestionBody),
    async (req, res, next) => {
      try {
        const { bookId, studentId } = req.body;
        const draft = await suggestionService.createDraft({
          bookId,
          studentId,
        });
        return res.json({ data: draft });
      } catch (error) {
        return next(error);
      }
    },
  );

  return router;
}

module.exports = { createSuggestionsRoutes };
