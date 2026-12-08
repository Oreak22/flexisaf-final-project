/** Builds student loan-history route handlers around the library service. */
function createLoansController(service) {
  return {
    list(req, res) {
      return res.json({
        data: service.listLoans(
          req.params.id,
          req.query.status?.trim().toLowerCase(),
        ),
      });
    },
  };
}

module.exports = { createLoansController };
