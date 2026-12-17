import { useState } from "react";
import {
  Bell,
  Check,
  ChevronRight,
  LoaderCircle,
  Star,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  NotificationCategory,
  NotificationIcon,
  NotificationItem,
} from "@/services/notifications";

type NotificationsProps = {
  notifications: NotificationItem[];
  loading: boolean;
  loadError: string | null;
  updateError: string | null;
  onRead: (notificationId: string) => void;
  onMarkAllRead: () => void;
  onRetry: () => void;
  onClose: () => void;
  presentation?: "page" | "drawer";
};

type NotificationFilter = "all" | NotificationCategory;

const filters: { id: NotificationFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "charging", label: "Charging" },
  { id: "account", label: "Account" },
  { id: "updates", label: "Updates" },
];

const icons: Record<NotificationIcon, LucideIcon> = {
  charging: Zap,
  wallet: Wallet,
  station: Bell,
  feature: Star,
};

function NotificationCard({
  notification,
  onClick,
}: {
  notification: NotificationItem;
  onClick: () => void;
}) {
  const Icon = icons[notification.icon];

  return (
    <button
      type="button"
      className={`ecoplug-notification-card${notification.read ? " is-read" : ""}`}
      aria-label={`${notification.read ? "Read" : "Unread"}: ${notification.title}. ${notification.description} ${notification.time}`}
      onClick={onClick}
    >
      <span
        className={`ecoplug-notification-card__icon ecoplug-notification-card__icon--${notification.tone}`}
        aria-hidden="true"
      >
        <Icon size={16} strokeWidth={1.8} />
        {!notification.read && (
          <span className="ecoplug-notification-card__unread-dot" />
        )}
      </span>
      <span className="ecoplug-notification-card__copy">
        <span className="ecoplug-notification-card__title">
          {notification.title}
        </span>
        <span className="ecoplug-notification-card__description">
          {notification.description}
        </span>
      </span>
      <span className="ecoplug-notification-card__meta" aria-hidden="true">
        <span className="ecoplug-notification-card__time">
          {notification.time}
        </span>
        <ChevronRight size={14} strokeWidth={1.8} />
      </span>
    </button>
  );
}

export default function Notifications({
  notifications,
  loading,
  loadError,
  updateError,
  onRead,
  onMarkAllRead,
  onRetry,
  onClose,
  presentation = "page",
}: NotificationsProps) {
  const [activeFilter, setActiveFilter] = useState<NotificationFilter>("all");
  const visibleNotifications = notifications.filter(
    (notification) =>
      activeFilter === "all" || notification.category === activeFilter,
  );
  const hasUnreadNotifications = notifications.some(
    (notification) => !notification.read,
  );

  const panel = (
    <section
      className={`ecoplug-notifications-panel${presentation === "drawer" ? " ecoplug-notifications-drawer__panel" : ""}`}
      aria-labelledby="ecoplug-notifications-title"
    >
        <header className="ecoplug-notifications-panel__header">
          <h1 id="ecoplug-notifications-title">Notifications</h1>
          <button
            type="button"
            className="ecoplug-notifications-panel__close"
            aria-label={
              presentation === "drawer"
                ? "Close notifications"
                : "Close notifications and return to Maps"
            }
            onClick={onClose}
          >
            <X size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </header>

        <div
          className="ecoplug-notifications-filters"
          role="group"
          aria-label="Filter notifications"
        >
          {filters.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className={`ecoplug-notifications-filters__chip${activeFilter === id ? " is-active" : ""}`}
              aria-pressed={activeFilter === id}
              onClick={() => setActiveFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div
          className="ecoplug-notifications-list"
          aria-label="Notification list"
          aria-busy={loading}
        >
          {updateError && (
            <p className="ecoplug-notifications-list__error" role="alert">
              {updateError}
            </p>
          )}

          {loading ? (
            <div className="ecoplug-notifications-state" role="status">
              <LoaderCircle
                className="ecoplug-notifications-state__spinner"
                size={22}
                aria-hidden="true"
              />
              <p>Loading notifications</p>
            </div>
          ) : loadError ? (
            <div className="ecoplug-notifications-state" role="alert">
              <p>{loadError}</p>
              <button
                type="button"
                className="ecoplug-notifications-state__action"
                onClick={onRetry}
              >
                Try again
              </button>
            </div>
          ) : visibleNotifications.length === 0 ? (
            <div className="ecoplug-notifications-state">
              <Bell size={24} aria-hidden="true" />
              <p>You’re all caught up.</p>
              <span>No notifications in this category.</span>
            </div>
          ) : (
            (["Today", "Yesterday"] as const).map((day) => {
              const dayNotifications = visibleNotifications.filter(
                (notification) => notification.day === day,
              );

              if (dayNotifications.length === 0) {
                return null;
              }

              return (
                <section
                  className="ecoplug-notifications-group"
                  key={day}
                  aria-label={day}
                >
                  <h2>{day}</h2>
                  {dayNotifications.map((notification) => (
                    <NotificationCard
                      key={notification.id}
                      notification={notification}
                      onClick={() => {
                        onRead(notification.id);
                        if (notification.href) {
                          window.location.assign(notification.href);
                        }
                      }}
                    />
                  ))}
                </section>
              );
            })
          )}
        </div>

        <footer className="ecoplug-notifications-panel__footer">
          <button
            type="button"
            className="ecoplug-notifications-panel__mark-read"
            disabled={
              loading || Boolean(loadError) || !hasUnreadNotifications
            }
            onClick={onMarkAllRead}
          >
            <Check size={16} strokeWidth={1.8} aria-hidden="true" />
            <span>Mark all as read</span>
          </button>
        </footer>
    </section>
  );

  if (presentation === "drawer") {
    return (
      <Dialog
        open
        onOpenChange={(isOpen) => {
          if (!isOpen) onClose();
        }}
      >
        <DialogContent
          className="ecoplug-notifications-drawer__content"
          overlayClassName="ecoplug-notifications-drawer__backdrop"
          showCloseButton={false}
        >
          <DialogTitle className="sr-only">Notifications</DialogTitle>
          {panel}
        </DialogContent>
      </Dialog>
    );
  }

  return <main className="ecoplug-notifications-page">{panel}</main>;
}
