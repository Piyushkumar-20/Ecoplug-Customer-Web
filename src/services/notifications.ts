export type NotificationCategory = "charging" | "account" | "updates";

export type NotificationIcon = "charging" | "wallet" | "station" | "feature";

export type NotificationTone =
  | "charging-complete"
  | "charging-started"
  | "wallet"
  | "station"
  | "feature";

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  description: string;
  time: string;
  day: "Today" | "Yesterday";
  icon: NotificationIcon;
  tone: NotificationTone;
  read: boolean;
  href?: string;
}

const developmentReadStateKey = "ecoplug:dev-notification-read-state";

function isReadState(value: unknown): value is Record<string, boolean> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((read) => typeof read === "boolean")
  );
}

function getDevelopmentReadState(): Record<string, boolean> {
  const storedState = window.sessionStorage.getItem(developmentReadStateKey);

  if (!storedState) {
    return {};
  }

  let parsedState: unknown;

  try {
    parsedState = JSON.parse(storedState);
  } catch {
    throw new Error("Saved notification read state is invalid.");
  }

  if (!isReadState(parsedState)) {
    throw new Error("Saved notification read state is invalid.");
  }

  return parsedState;
}

export async function getNotifications(): Promise<NotificationItem[]> {
  if (!import.meta.env.DEV) {
    return [];
  }

  const { mockNotifications } = await import("@/data/mockNotifications");
  const readState = getDevelopmentReadState();

  return mockNotifications.map((notification) => ({
    ...notification,
    read: readState[notification.id] ?? notification.read,
  }));
}

export function saveNotificationReadState(
  notifications: NotificationItem[],
): void {
  if (!import.meta.env.DEV) {
    return;
  }

  const readState = Object.fromEntries(
    notifications.map(({ id, read }) => [id, read]),
  );

  window.sessionStorage.setItem(
    developmentReadStateKey,
    JSON.stringify(readState),
  );
}
