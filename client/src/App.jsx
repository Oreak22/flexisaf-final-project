import { AuthProvider } from "./context/AuthContext.jsx";
import { AlertsProvider } from "./context/AlertsContext.jsx";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppShell } from "./components/layout/index.jsx";
import { ToastProvider } from "./components/common/index.jsx";
import { ErrorBoundary } from "./components/common/ErrorBoundary.jsx";
import { OfflineProvider } from "./context/OfflineContext.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import NotificationBell from "./features/alerts/NotificationBell.jsx";
import { lazy, Suspense } from "react";

const BookDetailPage = lazy(() => import("./pages/BookDetailPage.jsx"));
const ReservationsPage = lazy(() => import("./pages/ReservationsPage.jsx"));
const HistoryPage = lazy(() => import("./pages/HistoryPage.jsx"));
const AlertsPage = lazy(() => import("./pages/AlertsPage.jsx"));

/** Root application composition. */
function App() {
  const location = useLocation();
  const navItems = [
    { href: "/books", label: "Discover", icon: "search" },
    { href: "/reservations", label: "Reservations", icon: "check" },
    { href: "/history", label: "History", icon: "book" },
    { href: "/alerts", label: "Alerts", icon: "warning" },
  ];

  return (
    <ErrorBoundary>
      <AuthProvider>
        <OfflineProvider>
          <ToastProvider>
            <AlertsProvider>
              <AppShell
                activePath={location.pathname}
                navItems={navItems}
                actions={<NotificationBell />}
              >
                <Suspense>
                  <Routes>
                    <Route
                      path="/"
                      element={<Navigate to="/books" replace />}
                    />
                    <Route path="/books" element={<SearchPage />} />
                    <Route
                      path="/books/:bookId"
                      element={
                        <Suspense
                          fallback={<p role="status">Loading book details…</p>}
                        >
                          <BookDetailPage />
                        </Suspense>
                      }
                    />
                    <Route
                      path="/reservations"
                      element={
                        <Suspense
                          fallback={<p role="status">Loading reservations…</p>}
                        >
                          <ReservationsPage />
                        </Suspense>
                      }
                    />
                    <Route
                      path="/history"
                      element={
                        <Suspense
                          fallback={<p role="status">Loading history…</p>}
                        >
                          <HistoryPage />
                        </Suspense>
                      }
                    />
                    <Route
                      path="/alerts"
                      element={
                        <Suspense
                          fallback={<p role="status">Loading alerts…</p>}
                        >
                          <AlertsPage />
                        </Suspense>
                      }
                    />
                    <Route
                      path="*"
                      element={<Navigate to="/books" replace />}
                    />
                  </Routes>
                </Suspense>
              </AppShell>
            </AlertsProvider>
          </ToastProvider>
        </OfflineProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
