import { useState } from "react";
import {
  ArrowLeft,
  BatteryCharging,
  Check,
  Clock3,
  Copy,
  Download,
  IndianRupee,
  Leaf,
  Plug,
  Power,
  Square,
  Zap,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import activeSessionIllustration from "@/assets/charging-session-illustration.png";
import receiptIllustration from "@/assets/charging-session-receipt.png";
import type {
  ActiveChargingSession,
  ChargingSession,
  CompletedChargingSession,
} from "@/types/charging";

interface ChargingSessionPageProps {
  session: ChargingSession | null;
  onStopSession?: (
    sessionId: string,
  ) => Promise<CompletedChargingSession>;
  onDownloadReceipt?: (
    session: CompletedChargingSession,
  ) => Promise<void>;
  onDone?: () => void;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatNumber(value: number, maximumFractionDigits = 2) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits,
  }).format(value);
}

function formatDuration(seconds: number) {
  const duration = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(duration / 3600);
  const minutes = Math.floor((duration % 3600) / 60);
  const remainingSeconds = duration % 60;

  return [hours, minutes, remainingSeconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

function formatShortDuration(seconds: number) {
  const minutes = Math.max(0, Math.round(seconds / 60));
  return `${minutes} min`;
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .replace(/\s/g, "")
    .toUpperCase();
}

function formatTimeRange(start: string, end: string) {
  const startTime = formatTime(start);
  const endTime = formatTime(end);
  const startMeridiem = startTime.slice(-2);
  const endMeridiem = endTime.slice(-2);

  if (startMeridiem === endMeridiem) {
    return `${startTime.slice(0, -2)}–${endTime.slice(0, -2)} ${endMeridiem}`;
  }

  return `${startTime}–${endTime}`;
}

function formatPercent(value: number) {
  return Number.isFinite(value)
    ? Math.min(100, Math.max(0, Math.round(value)))
    : 0;
}

function ChargingHeader({ completed }: { completed: boolean }) {
  return (
    <header className="charging-session-header">
      <a
        className="charging-session-header__back"
        href="/maps"
        aria-label="Back to Maps"
      >
        <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
      </a>
      <h1>{completed ? "Session Summary" : "Charging Session"}</h1>
      <span className="charging-session-header__status">
        {completed ? "Completed" : "Charging"}
      </span>
    </header>
  );
}

function SessionProgress({
  percent,
  completed,
}: {
  percent: number;
  completed: boolean;
}) {
  const batteryPercent = formatPercent(percent);

  return (
    <div
      className={`charging-session-progress-wrap${
        completed ? " is-completed" : ""
      }`}
    >
      <progress
        className="charging-session-progress"
        value={batteryPercent}
        max={100}
        aria-label={`Battery state of charge ${batteryPercent}%`}
        aria-valuetext={`${batteryPercent}%`}
      />
    </div>
  );
}

function SessionStepper({ completed }: { completed: boolean }) {
  return (
    <ol
      className={`charging-session-stepper${completed ? " is-completed" : ""}`}
      aria-label="Charging session progress"
    >
      <li className="charging-session-stepper__step is-done">
        <span className="charging-session-stepper__track">
          <span className="charging-session-stepper__line is-hidden" />
          <span className="charging-session-stepper__circle">
            <Check size={14} strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span className="charging-session-stepper__line is-done" />
        </span>
        <span className="charging-session-stepper__label">Connected</span>
      </li>
      <li
        className={`charging-session-stepper__step${
          completed ? " is-done" : " is-current"
        }`}
        aria-current={completed ? undefined : "step"}
      >
        <span className="charging-session-stepper__track">
          <span className="charging-session-stepper__line is-done" />
          <span className="charging-session-stepper__circle">
            {completed ? (
              <Check size={14} strokeWidth={2.5} aria-hidden="true" />
            ) : (
              <Zap size={14} fill="currentColor" aria-hidden="true" />
            )}
          </span>
          <span
            className={`charging-session-stepper__line${
              completed ? " is-done" : ""
            }`}
          />
        </span>
        <span className="charging-session-stepper__label">Charging</span>
        {!completed && (
          <span className="charging-session-stepper__sub">Active</span>
        )}
      </li>
      <li
        className={`charging-session-stepper__step${
          completed ? " is-done" : ""
        }`}
      >
        <span className="charging-session-stepper__track">
          <span
            className={`charging-session-stepper__line${
              completed ? " is-done" : ""
            }`}
          />
          <span className="charging-session-stepper__circle">
            {completed && (
              <Check size={14} strokeWidth={2.5} aria-hidden="true" />
            )}
          </span>
          <span className="charging-session-stepper__line is-hidden" />
        </span>
        <span className="charging-session-stepper__label">Completed</span>
        {!completed && (
          <span className="charging-session-stepper__sub">Upcoming</span>
        )}
      </li>
    </ol>
  );
}

function ActiveHero({ session }: { session: ActiveChargingSession }) {
  const batteryPercent = formatPercent(session.batteryPercent);

  return (
    <section className="charging-session-hero" aria-label="Live charging">
      <div className="charging-session-hero__telemetry">
        <div className="charging-session-hero__soc">
          <strong>{batteryPercent}%</strong>
          <span>BATTERY SoC</span>
        </div>
        <span className="charging-session-power">
          <Zap size={14} strokeWidth={2.2} aria-hidden="true" />
          {session.powerKw === null
            ? "— kW"
            : `${formatNumber(session.powerKw, 1)} kW`}
        </span>
      </div>
      <SessionProgress percent={batteryPercent} completed={false} />
      <div className="charging-session-hero__illustration">
        <img
          src={activeSessionIllustration}
          alt="Electric vehicle connected to a charging station"
        />
      </div>
      <SessionStepper
        completed={false}
      />
    </section>
  );
}

function CompletedHero({
  session,
}: {
  session: CompletedChargingSession;
}) {
  const batteryPercent = formatPercent(session.batteryPercent);
  const gainedPercent = Math.max(
    0,
    batteryPercent - formatPercent(session.startingBatteryPercent),
  );

  return (
    <section
      className="charging-session-hero is-receipt"
      aria-label="Session result"
    >
      <div className="charging-session-hero__telemetry">
        <div className="charging-session-hero__soc">
          <strong>{batteryPercent}%</strong>
          <span>FINAL BATTERY SoC</span>
        </div>
        <span className="charging-session-gain">
          <Zap size={14} fill="currentColor" aria-hidden="true" />
          +{gainedPercent}% Gained
        </span>
      </div>
      <SessionProgress percent={batteryPercent} completed />
      <div className="charging-session-hero__receipt-image">
        <img
          src={receiptIllustration}
          alt="Electric SUV and charging station"
        />
      </div>
      <SessionStepper completed />
    </section>
  );
}

function MetricTile({
  icon,
  tone,
  label,
  value,
}: {
  icon: "currency" | "energy" | "time" | "leaf";
  tone: "blue" | "gold" | "neutral" | "mint";
  label: string;
  value: string;
}) {
  const Icon =
    icon === "currency"
      ? IndianRupee
      : icon === "energy"
        ? Zap
        : icon === "time"
          ? Clock3
          : Leaf;

  return (
    <div className="charging-session-metric">
      <span className={`charging-session-metric__icon is-${tone}`}>
        <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
      </span>
      <span className="charging-session-metric__text">
        <span>{label}</span>
        <strong>{value}</strong>
      </span>
    </div>
  );
}

function ActiveDetails({ session }: { session: ActiveChargingSession }) {
  return (
    <section className="charging-session-details">
      <h2>Session Details</h2>
      <div className="charging-session-metrics">
        <MetricTile
          icon="currency"
          tone="blue"
          label="Charging Cost"
          value={formatCurrency(session.chargingCost)}
        />
        <MetricTile
          icon="energy"
          tone="gold"
          label="Energy Delivered"
          value={`${formatNumber(session.energyDeliveredKwh, 3)} kWh`}
        />
        <MetricTile
          icon="time"
          tone="neutral"
          label="Charging Time"
          value={formatDuration(session.elapsedSeconds)}
        />
        <MetricTile
          icon="leaf"
          tone="mint"
          label="CO₂ Saved"
          value={`${formatNumber(session.co2SavedKg, 1)} kg`}
        />
      </div>
    </section>
  );
}

function ConnectorStrip({
  session,
  onCopy,
  copyStatus,
}: {
  session: ActiveChargingSession;
  onCopy: () => void;
  copyStatus: string | null;
}) {
  return (
    <section className="charging-session-connector" aria-label="Connector">
      <div className="charging-session-connector__label">
        <Plug size={14} strokeWidth={2} aria-hidden="true" />
        <span>
          {session.connectorName} • {session.connectorType}
        </span>
      </div>
      <button
        className="charging-session-connector__copy"
        type="button"
        onClick={onCopy}
        aria-label={`Copy connector ID ${session.connectorId}`}
      >
        <span>{copyStatus || "Tap to copy ID"}</span>
        <Copy size={12} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </section>
  );
}

function ReceiptBreakdown({
  session,
}: {
  session: CompletedChargingSession;
}) {
  const power =
    session.powerKw === null
      ? "— kW"
      : `${formatNumber(session.powerKw, 1)} kW`;
  const stationLabel = [session.stationName, session.location]
    .filter(Boolean)
    .join(", ");
  const taxRate =
    session.energyCost > 0
      ? Math.round((session.taxAmount / session.energyCost) * 100)
      : null;

  return (
    <section className="charging-session-receipt">
      <h2>Receipt Breakdown</h2>
      <div className="charging-session-receipt__card">
        <div className="charging-session-receipt__payment">
          <div>
            <span>Total Paid</span>
            <small>{formatDate(session.paidAt)}</small>
          </div>
          <div className="charging-session-receipt__amount">
            <strong>{formatCurrency(session.totalPaid)}</strong>
            <span className="charging-session-receipt__badge">
              <Check size={12} strokeWidth={2.5} aria-hidden="true" />
              Paid via {session.paymentMethod}
            </span>
            <small>Txn ID: {session.transactionId}</small>
          </div>
        </div>

        <dl className="charging-session-receipt__rows">
          <div>
            <dt>Station</dt>
            <dd>{stationLabel}</dd>
          </div>
          <div>
            <dt>Session Info</dt>
            <dd>
              {formatShortDuration(session.elapsedSeconds)} (
              {formatTimeRange(session.startedAt, session.endedAt)}) •{" "}
              {session.connectorType} ({power})
            </dd>
          </div>
        </dl>

        <span className="charging-session-receipt__divider" />

        <dl className="charging-session-receipt__rows is-billing">
          <div>
            <dt>
              Energy Used (₹{formatNumber(session.tariffPerKwh, 0)} / kWh)
            </dt>
            <dd>{formatNumber(session.energyDeliveredKwh, 3)} kWh</dd>
          </div>
          <div>
            <dt>Energy Cost</dt>
            <dd>{formatCurrency(session.energyCost)}</dd>
          </div>
          <div>
            <dt>
              {taxRate === null ? "Taxes (GST)" : `Taxes (${taxRate}% GST)`}
            </dt>
            <dd>{formatCurrency(session.taxAmount)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function StopChargingDialog({
  open,
  pending,
  error,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  pending: boolean;
  error: string | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="charging-session-stop-dialog"
        overlayClassName="charging-session-stop-overlay"
        showCloseButton={false}
      >
        <span className="charging-session-stop-dialog__icon" aria-hidden="true">
          <Power size={24} strokeWidth={2.2} />
        </span>
        <DialogTitle className="charging-session-stop-dialog__title">
          Stop Charging Session?
        </DialogTitle>
        <DialogDescription className="charging-session-stop-dialog__description">
          Are you sure you want to stop charging your vehicle? Your current
          charging session will end.
        </DialogDescription>
        {error && (
          <p className="charging-session-stop-dialog__error" role="alert">
            {error}
          </p>
        )}
        <div className="charging-session-stop-dialog__actions">
          <button
            className="charging-session-stop-dialog__confirm"
            type="button"
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? "Stopping…" : "Stop Charging"}
          </button>
          <button
            className="charging-session-stop-dialog__cancel"
            type="button"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Continue Charging
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ChargingSessionEmptyState() {
  return (
    <main className="charging-session-page charging-session-page--empty">
      <a
        className="charging-session-header__back"
        href="/maps"
        aria-label="Back to Maps"
      >
        <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
      </a>
      <div className="charging-session-page__empty">
        <BatteryCharging size={32} strokeWidth={1.8} aria-hidden="true" />
        <h1>No active charging session</h1>
        <p>
          Live charging sessions are not available yet. No charging has been
          started.
        </p>
        <a href="/maps">Return to Maps</a>
      </div>
    </main>
  );
}

function ChargingSessionContent({
  session,
  onStopSession,
  onDownloadReceipt,
  onDone,
}: ChargingSessionPageProps) {
  const [stopDialogOpen, setStopDialogOpen] = useState(false);
  const [stopPending, setStopPending] = useState(false);
  const [stopError, setStopError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [completedSession, setCompletedSession] =
    useState<CompletedChargingSession | null>(
      session?.status === "completed" ? session : null,
    );

  if (!session) return <ChargingSessionEmptyState />;

  const visibleSession = completedSession ?? session;

  const handleCopyConnectorId = async () => {
    if (session.status !== "charging") return;

    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard access is unavailable in this browser.");
      }
      await navigator.clipboard.writeText(session.connectorId);
      setCopyError(null);
      setCopyStatus("Copied");
    } catch (error) {
      console.error("Connector ID could not be copied.", error);
      setCopyStatus(null);
      setCopyError("Connector ID could not be copied. Please try again.");
    }
  };

  const handleStopSession = async () => {
    if (session.status !== "charging" || !onStopSession) {
      setStopError("Stopping this charging session is unavailable.");
      return;
    }

    setStopPending(true);
    setStopError(null);

    try {
      const completed = await onStopSession(session.id);
      if (completed.status !== "completed") {
        throw new Error("The stop response did not contain a completed session.");
      }
      setCompletedSession(completed);
      setStopDialogOpen(false);
    } catch (error) {
      console.error("The charging session could not be stopped.", error);
      setStopError("The session could not be stopped. Please try again.");
    } finally {
      setStopPending(false);
    }
  };

  const handleDownloadReceipt = async () => {
    if (visibleSession.status !== "completed") return;

    setReceiptError(null);
    try {
      if (onDownloadReceipt) {
        await onDownloadReceipt(visibleSession);
      } else if (visibleSession.receiptUrl) {
        const downloadLink = document.createElement("a");
        downloadLink.href = visibleSession.receiptUrl;
        downloadLink.download = `ecoplug-receipt-${visibleSession.id}.pdf`;
        downloadLink.rel = "noopener";
        downloadLink.click();
      } else {
        window.print();
      }
    } catch (error) {
      console.error("The charging receipt could not be downloaded.", error);
      setReceiptError("The receipt could not be downloaded. Please try again.");
    }
  };

  const handleDone = () => {
    if (onDone) {
      onDone();
      return;
    }
    window.location.assign("/maps");
  };

  const isCompleted = visibleSession.status === "completed";

  return (
    <main
      className={`charging-session-page${
        isCompleted ? " is-completed" : ""
      }`}
    >
      <div className="charging-session-page__scroll">
        <div className="charging-session-page__content">
          <ChargingHeader completed={isCompleted} />

          {isCompleted ? (
            <>
              <CompletedHero session={visibleSession} />
              <ReceiptBreakdown session={visibleSession} />
            </>
          ) : (
            <>
              <ActiveHero session={visibleSession} />
              <ActiveDetails session={visibleSession} />
              <ConnectorStrip
                session={visibleSession}
                onCopy={() => void handleCopyConnectorId()}
                copyStatus={copyStatus}
              />
              {copyError && (
                <p className="charging-session-page__error" role="alert">
                  {copyError}
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {isCompleted ? (
        <footer className="charging-session-footer is-receipt">
          <div className="charging-session-footer__buttons">
            <button
              className="charging-session-footer__download"
              type="button"
              onClick={() => void handleDownloadReceipt()}
            >
              <Download size={16} strokeWidth={2} aria-hidden="true" />
              Download PDF
            </button>
            <button
              className="charging-session-footer__done"
              type="button"
              onClick={handleDone}
            >
              Done
            </button>
          </div>
          {receiptError && (
            <p className="charging-session-footer__error" role="alert">
              {receiptError}
            </p>
          )}
        </footer>
      ) : (
        <>
          <footer className="charging-session-footer">
            <button
              className="charging-session-footer__stop"
              type="button"
              onClick={() => {
                setStopError(null);
                setStopDialogOpen(true);
              }}
            >
              <Square size={14} fill="currentColor" aria-hidden="true" />
              Stop Charging
            </button>
          </footer>
          <StopChargingDialog
            open={stopDialogOpen}
            pending={stopPending}
            error={stopError}
            onOpenChange={(open) => {
              if (!stopPending) setStopDialogOpen(open);
            }}
            onConfirm={() => void handleStopSession()}
          />
        </>
      )}
    </main>
  );
}

function ChargingSessionPage(props: ChargingSessionPageProps) {
  const sessionKey = props.session
    ? `${props.session.id}:${props.session.status}`
    : "empty";

  return <ChargingSessionContent key={sessionKey} {...props} />;
}

export default ChargingSessionPage;
