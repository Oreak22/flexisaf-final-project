import { AppShell } from "./components/layout/index.jsx";
import { ToastProvider } from "./components/common/index.jsx";
import StyleguidePage from "./pages/StyleguidePage.jsx";

/** Root application composition. */
function App() {
  const activePath =
    window.location.pathname === "/" ? "/styleguide" : window.location.pathname;
  return (
    <ToastProvider>
      <AppShell activePath={activePath}>
        <StyleguidePage />
      </AppShell>
    </ToastProvider>
  );
}

export default App;
