/** Builds alert list and mark-read route handlers around the library service. */
function createAlertsController(service) {
  return {
    list(req, res) {
      return res.json({ data: service.listAlerts(req.params.id) });
    },
    markRead(req, res) {
      return res.json({ data: service.markAlertRead(req.params.id) });
    },
  };
}

module.exports = { createAlertsController };
