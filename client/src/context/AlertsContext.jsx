import { createContext, useContext } from "react";
import { useAlerts } from "../features/alerts/useAlerts.js";

const AlertsContext = createContext(null);

export function AlertsProvider({ children }) {
  const alerts = useAlerts();
  return (
    <AlertsContext.Provider value={alerts}>{children}</AlertsContext.Provider>
  );
}

export function useAlertsContext() {
  const context = useContext(AlertsContext);
  if (!context)
    throw new Error("useAlertsContext must be used inside AlertsProvider");
  return context;
}
