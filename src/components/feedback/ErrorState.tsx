import type { ComponentProps } from "react";
import type { LucideIcon } from "lucide-react";
import {
  CircleAlert,
  RotateCcw,
  ServerCrash,
  ShieldAlert,
  WifiOff,
} from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";

type ErrorStateVariant = "card" | "inline" | "banner" | "page" | "compact";
type ErrorStateTone =
  | "error"
  | "network"
  | "server"
  | "permission"
  | "notFound";

interface ErrorStateProps extends ComponentProps<"div"> {
  variant?: ErrorStateVariant;
  tone?: ErrorStateTone;
  title?: string;
  description?: string;
  actionLabel?: string;
  onRetry?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  icon?: LucideIcon;
}

const toneIcons: Record<ErrorStateTone, LucideIcon> = {
  error: CircleAlert,
  network: WifiOff,
  server: ServerCrash,
  permission: ShieldAlert,
  notFound: CircleAlert,
};

const defaultContent: Record<
  ErrorStateTone,
  { title: string; description: string }
> = {
  error: {
    title: "Something went wrong",
    description: "We couldn't complete your request. Please try again.",
  },
  network: {
    title: "You're offline",
    description: "Check your internet connection and try again.",
  },
  server: {
    title: "Service unavailable",
    description: "We're having trouble connecting right now.",
  },
  permission: {
    title: "Access denied",
    description: "You don't have permission to view this page.",
  },
  notFound: {
    title: "We couldn't find it",
    description: "The requested information may have been moved or deleted.",
  },
};

function ErrorState({
  variant = "card",
  tone = "error",
  title,
  description,
  actionLabel = "Try again",
  onRetry,
  secondaryActionLabel,
  onSecondaryAction,
  icon,
  className,
  ...props
}: ErrorStateProps) {
  const content = defaultContent[tone];
  const Icon = icon ?? toneIcons[tone];
  const resolvedTitle = title ?? content.title;
  const resolvedDescription = description ?? content.description;

  const isInline = variant === "inline";
  const isBanner = variant === "banner";
  const isCompact = variant === "compact";
  const isPage = variant === "page";

  return (
    <div
      role="alert"
      className={cn(
        isInline &&
          "flex w-full items-start gap-3 rounded-lg border border-status-faulted-border bg-status-faulted-bg px-4 py-3",
        isBanner &&
          "flex w-full items-center justify-between gap-4 rounded-lg border border-status-faulted-border bg-status-faulted-bg px-4 py-3 sm:px-5",
        isCompact &&
          "flex w-full items-center gap-3 rounded-lg border border-border bg-card p-3",
        !isInline &&
          !isBanner &&
          !isCompact &&
          "w-full",
        variant === "card" &&
          "max-w-md rounded-xl border border-status-faulted-border bg-card p-6 shadow-sm",
        isPage &&
          "flex min-h-80 flex-col items-center justify-center px-6 py-10 text-center",
        className,
      )}
      {...props}
    >
      {(isInline || isBanner || isCompact) ? (
        <>
          <div
            className={cn(
              "flex shrink-0 items-center justify-center text-status-faulted-fg",
              isCompact ? "size-9 rounded-lg bg-status-faulted-bg" : "size-10 rounded-full",
            )}
          >
            <Icon
              className={cn(isCompact ? "size-5" : "size-5")}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="type-label font-semibold text-foreground">
              {resolvedTitle}
            </h2>
            <p className="mt-0.5 type-small text-muted-foreground">
              {resolvedDescription}
            </p>
          </div>

          {(onRetry || onSecondaryAction) && (
            <div
              className={cn(
                "flex shrink-0 items-center gap-2",
                isInline && "flex-col items-stretch sm:flex-row",
              )}
            >
              {onSecondaryAction && secondaryActionLabel && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onSecondaryAction}
                >
                  {secondaryActionLabel}
                </Button>
              )}
              {onRetry && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRetry}
                >
                  {actionLabel}
                </Button>
              )}
            </div>
          )}
        </>
      ) : (
        <div
          className={cn(
            "flex",
            isPage
              ? "flex-col items-center text-center"
              : "flex-col items-start text-left",
          )}
        >
          <div
            className={cn(
              "flex size-14 items-center justify-center rounded-full bg-status-faulted-bg text-status-faulted-fg",
              isPage && "size-16",
            )}
          >
            <Icon className="size-6" aria-hidden="true" />
          </div>

          <h2
            className={cn(
              "mt-5 type-heading text-foreground",
              isPage && "max-w-md",
            )}
          >
            {resolvedTitle}
          </h2>
          <p
            className={cn(
              "mt-2 type-body text-muted-foreground",
              isPage ? "max-w-md" : "max-w-sm",
            )}
          >
            {resolvedDescription}
          </p>

          {(onRetry || onSecondaryAction) && (
            <div
              className={cn(
                "mt-6 flex flex-wrap gap-2",
                isPage && "justify-center",
              )}
            >
              {onRetry && (
                <Button size="lg" onClick={onRetry}>
                  <RotateCcw className="size-4" aria-hidden="true" />
                  {actionLabel}
                </Button>
              )}
              {onSecondaryAction && secondaryActionLabel && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={onSecondaryAction}
                >
                  {secondaryActionLabel}
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export { ErrorState };
export type {
  ErrorStateProps,
  ErrorStateTone,
  ErrorStateVariant,
};