/** Builds reservation route handlers around the library service. */
function createReservationsController(service) {
  return {
    create(req, res) {
      const reservation = service.createReservation(req.body);
      return res.status(201).json({ data: reservation });
    },
    list(req, res) {
      const { studentId, status } = req.query;
      return res.json({
        data: service.listReservations(
          studentId.trim(),
          status?.trim().toLowerCase(),
        ),
      });
    },
    cancel(req, res) {
      return res.json({ data: service.cancelReservation(req.params.id) });
    },
  };
}

module.exports = { createReservationsController };
