import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import BottomNavigation from "@/components/layout/BottomNavigation";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import ChargingMap from "@/pages/ChargingMap";
import Notifications from "@/pages/Notifications";
import Wallet from "@/pages/Wallet";
import ProfileSettingsPage from "@/pages/profile&setting";
import SupportPage from "@/pages/support";
import SearchPage from "@/pages/SearchPage";
import {
  getNotifications,
  saveNotificationReadState,
} from "@/services/notifications";
import type { NotificationItem } from "@/services/notifications";

const ChargerDetails = lazy(() => import("@/pages/ChargerDetails"));
const ChargerAmount = lazy(() => import("@/pages/chargerAmount"));
const ChargingSessionPage = lazy(() => import("@/pages/ChargingSession"));
const ChargingSessionPreview = import.meta.env.DEV
  ? lazy(() => import("@/pages/ChargingSessionPreview"))
  : null;

function App() {
  const currentPath = window.location.pathname;
  const previewQuery = new URLSearchParams(window.location.search).get(
    "preview",
  );
  const sessionPreview =
    import.meta.env.DEV &&
    (previewQuery === "active" || previewQuery === "receipt")
      ? previewQuery
      : null;

  const chargerDetailsMatch = currentPath.match(/^\/chargers\/([^/]+)\/?$/);
  const isConfigureChargingPage = currentPath === "/configure-charging";
  const isChargingSessionPage = currentPath === "/charging-session";
  const isNotificationsPage = currentPath === "/notifications";

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationsLoadError, setNotificationsLoadError] = useState<
    string | null
  >(null);
  const [notificationsUpdateError, setNotificationsUpdateError] = useState<
    string | null
  >(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const loadNotifications = useCallback(() => getNotifications(), []);

  useEffect(() => {
    let active = true;

    loadNotifications()
      .then((loadedNotifications) => {
        if (active) {
          setNotifications(loadedNotifications);
        }
      })
      .catch(() => {
        if (active) {
          setNotificationsLoadError(
            "Notifications couldn't be loaded. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setNotificationsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [loadNotifications]);

  const retryLoadingNotifications = useCallback(async () => {
    setNotificationsLoading(true);
    setNotificationsLoadError(null);

    try {
      setNotifications(await loadNotifications());
    } catch {
      setNotificationsLoadError(
        "Notifications couldn't be loaded. Please try again.",
      );
    } finally {
      setNotificationsLoading(false);
    }
  }, [loadNotifications]);

  const commitNotifications = useCallback((next: NotificationItem[]) => {
    try {
      saveNotificationReadState(next);
      setNotifications(next);
      setNotificationsUpdateError(null);
    } catch {
      setNotificationsUpdateError(
        "Your notification changes couldn't be saved.",
      );
    }
  }, []);

  const markNotificationRead = useCallback(
    (notificationId: string) => {
      commitNotifications(
        notifications.map((notification) =>
          notification.id === notificationId
            ? { ...notification, read: true }
            : notification,
        ),
      );
    },
    [commitNotifications, notifications],
  );

  const markAllNotificationsRead = useCallback(() => {
    commitNotifications(
      notifications.map((notification) => ({ ...notification, read: true })),
    );
  }, [commitNotifications, notifications]);

  const notificationsProps = {
    notifications,
    loading: notificationsLoading,
    loadError: notificationsLoadError,
    updateError: notificationsUpdateError,
    onRead: markNotificationRead,
    onMarkAllRead: markAllNotificationsRead,
    onRetry: () => void retryLoadingNotifications(),
  };

  const page = isNotificationsPage ? (
    <Notifications
      {...notificationsProps}
      onClose={() => window.location.assign("/maps")}
    />
  ) : isChargingSessionPage ? (
    <Suspense
      fallback={
        <main className="charging-session-page">
          <div className="charging-session-page__empty" role="status">
            Loading charging session…
          </div>
        </main>
      }
    >
      {sessionPreview && ChargingSessionPreview ? (
        <ChargingSessionPreview mode={sessionPreview} />
      ) : (
        <ChargingSessionPage session={null} />
      )}
    </Suspense>
  ) : isConfigureChargingPage ? (
    <Suspense
      fallback={
        <main className="charger-details-screen">
          <div className="charger-details-state" role="status">
            Loading charging configuration…
          </div>
        </main>
      }
    >
      <ChargerAmount />
    </Suspense>
  ) : chargerDetailsMatch ? (
    <Suspense
      fallback={
        <main className="charger-details-screen">
          <div className="charger-details-state" role="status">
            Loading charger details…
          </div>
        </main>
      }
    >
      <ChargerDetails stationId={decodeURIComponent(chargerDetailsMatch[1])} />
    </Suspense>
  ) : currentPath === "/wallet" ? (
    <Wallet />
  ) : currentPath === "/support" ? (
    <SupportPage />
  ) : ["/account", "/profile", "/settings"].includes(currentPath) ? (
    <ProfileSettingsPage
      hasUnreadNotifications={notifications.some(
        (notification) => !notification.read,
      )}
      notificationsOpen={notificationsOpen}
      onNotificationsClick={() => setNotificationsOpen(true)}
    />
  ) : (
    <ChargingMap />
  );

  if (currentPath === "/search") {
    return <SearchPage />;
  }

  return (
    <div
      className={`ecoplug-app-shell ecoplug-app-shell--map min-h-screen bg-background text-foreground${
        chargerDetailsMatch ? " ecoplug-app-shell--charger-details" : ""
      }${
        isChargingSessionPage ? " ecoplug-app-shell--charging-session" : ""
      }`}
    >
      <DesktopSidebar />

      <div className="ecoplug-app-content">
        {page}

        {!isNotificationsPage && notificationsOpen && (
          <Notifications
            {...notificationsProps}
            presentation="drawer"
            onClose={() => setNotificationsOpen(false)}
          />
        )}

        {!isChargingSessionPage && <BottomNavigation />}
      </div>
    </div>
  );
}

export default App;