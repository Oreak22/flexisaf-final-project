/** Builds catalogue route handlers around the library service. */
function createBooksController(service) {
  return {
    list(req, res) {
      const { q = "", genre, level, available, page = "1" } = req.query;
      const result = service.listBooks({
        q: typeof q === "string" ? q.trim() : "",
        genre: genre?.trim(),
        level: level?.trim(),
        available: available === undefined ? undefined : available === "true",
        page: Number(page),
      });
      return res.json(result);
    },
    get(req, res) {
      return res.json({ data: service.getBook(req.params.id) });
    },
  };
}

module.exports = { createBooksController };
