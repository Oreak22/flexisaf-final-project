import { useToast, StatusBadge } from "../components/common/index.jsx";
import { OfflineBanner } from "../components/common/OfflineBanner.jsx";
import { Banner } from "../components/common/index.jsx";
import { Button, Card } from "../components/ui/index.jsx";
import {
  PageContainer,
  PageHeader,
  Stack,
} from "../components/layout/index.jsx";
import { useAlertsContext } from "../context/AlertsContext.jsx";

/** Lists overdue and due-soon notifications with optimistic read state. */
export default function AlertsPage() {
  const showToast = useToast();
  const { alerts, unreadCount, status, error, reload, markRead } =
    useAlertsContext();

  async function markAsRead(alertId) {
    try {
      await markRead(alertId);
      showToast("Alert marked as read.", "success");
    } catch (caughtError) {
      showToast(caughtError.message, "danger");
    }
  }

  const firstUnread = alerts.find((alert) => !alert.readAt);

  return (
    <PageContainer>
      <OfflineBanner />
      <PageHeader
        eyebrow="Library notifications"
        title="Alerts"
        description={`${unreadCount} unread alert${unreadCount === 1 ? "" : "s"}`}
      />

      {firstUnread ? (
        <Banner
          className="alert-banner"
          title={firstUnread.type === "overdue" ? "Book overdue" : "Due soon"}
          variant={firstUnread.type === "overdue" ? "danger" : "warning"}
        >
          {firstUnread.message}
        </Banner>
      ) : null}

      <div aria-live="polite">
        {status === "loading" && alerts.length === 0 ? (
          <p>Loading alerts…</p>
        ) : null}
        {status === "error" && alerts.length === 0 ? (
          <Banner
            title="Alerts could not load"
            variant="danger"
            action={<Button onClick={reload}>Try again</Button>}
          >
            {error?.message || "Please try again."}
          </Banner>
        ) : null}
        {status === "success" && alerts.length === 0 ? (
          <p>No overdue or due-soon alerts.</p>
        ) : null}

        <Stack gap="3" className="alerts-page">
          {alerts.map((alert) => (
            <Card
              as="article"
              key={alert.id}
              className={`alert-card ${alert.readAt ? "" : "alert-card--unread"}`}
            >
              <div className="alert-card__heading">
                <StatusBadge status={alert.type} />
                {alert.readAt ? (
                  <span>Read</span>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => markAsRead(alert.id)}
                  >
                    Mark as read
                  </Button>
                )}
              </div>
              <p className="alert-card__message">{alert.message}</p>
            </Card>
          ))}
        </Stack>
      </div>
    </PageContainer>
  );
}
