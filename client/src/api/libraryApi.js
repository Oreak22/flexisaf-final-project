import { apiClient } from "./apiClient.js";

export function searchBooks(params = {}, options) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return apiClient.get(`/api/books${query ? `?${query}` : ""}`, options);
}

export function getHealth(options) {
  return apiClient.get("/api/health", options);
}

export function getBook(bookId, options) {
  return apiClient.get(`/api/books/${encodeURIComponent(bookId)}`, options);
}

export function createReservation(studentId, bookId, options) {
  return apiClient.post("/api/reservations", { studentId, bookId }, options);
}

export function listReservations(studentId, status, options) {
  const search = new URLSearchParams({ studentId });
  if (status) search.set("status", status);
  return apiClient.get(`/api/reservations?${search.toString()}`, options);
}

export function cancelReservation(reservationId, options) {
  return apiClient.delete(
    `/api/reservations/${encodeURIComponent(reservationId)}`,
    options,
  );
}

export function listAlerts(studentId, options) {
  return apiClient.get(
    `/api/students/${encodeURIComponent(studentId)}/alerts`,
    options,
  );
}

export function markAlertRead(alertId, options) {
  return apiClient.patch(
    `/api/alerts/${encodeURIComponent(alertId)}/read`,
    {},
    options,
  );
}

export function requestSuggestions(studentId, bookId, options) {
  return apiClient.post("/api/suggestions", { studentId, bookId }, options);
}

export function listLoans(studentId, status, options) {
  const search = new URLSearchParams({});
  if (status) search.set("status", status);
  const query = search.toString();
  return apiClient.get(
    `/api/students/${encodeURIComponent(studentId)}/loans${query ? `?${query}` : ""}`,
    options,
  );
}
