import { Banner } from "./index.jsx";
import { useOffline } from "../../context/OfflineContext.jsx";

export function OfflineBanner() {
  const { offline } = useOffline();
  if (!offline) return null;
  return (
    <Banner title="You are offline" variant="warning">
      Your changes may not save until your connection returns.
    </Banner>
  );
}
