import { useEffect, useRef, useState } from "react";
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import {
  ChevronLeft,
  CreditCard,
  IndianRupee,
  Plug,
  ReceiptText,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  ChargingMode,
  ChargingSessionContext,
  ChargingTarget,
} from "@/types/charging";
import dialCenterUrl from "@/assets/charging-session-dial-center.svg";
import dialGradientRingUrl from "@/assets/charging-session-gradient-ring.svg";
import dialTrackUrl from "@/assets/charging-session-track.svg";
import dialMarkerInnerUrl from "@/assets/charging-session-marker-inner.svg";
import dialMarkerOuterUrl from "@/assets/charging-session-marker-outer.svg";
import {
  calculateSessionCostEstimate,
  clampChargingTarget,
  convertChargingTarget,
  getChargingMaximums,
  roundCurrency,
} from "@/services/chargingCalculations";
import { getChargingSessionContext } from "@/services/chargingSession";

type DialStyle = CSSProperties & {
  "--charger-amount-dial-angle": string;
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatCurrency(value: number) {
  return `₹${currencyFormatter.format(value)}`;
}

function formatEnergy(value: number) {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 3,
  }).format(value);
}

function getAvailabilityClass(availability: ChargingSessionContext["availability"]) {
  if (availability === "Available") return "is-available";
  if (availability === "In Use") return "is-busy";
  return "is-unavailable";
}

function ConnectorSummary({
  context,
}: {
  context: ChargingSessionContext;
}) {
  return (
    <section
      className="charger-amount-connector"
      aria-label="Selected connector"
    >
      <span className="charger-amount-connector__icon" aria-hidden="true">
        <Plug size={22} strokeWidth={1.8} />
      </span>
      <span className="charger-amount-connector__copy">
        <strong>
          {context.connectorName} ·{" "}
          {context.powerKw === null ? "—" : `${context.powerKw} kW`}
          {context.currentType && ` ${context.currentType}`}
        </strong>
        <span>
          {context.connectorType} · {context.stationName} · {context.location}
        </span>
      </span>
      <span
        className={`charger-amount-connector__status ${getAvailabilityClass(
          context.availability,
        )}`}
      >
        <span aria-hidden="true" />
        {context.availability}
      </span>
    </section>
  );
}

function ChargingDial({
  mode,
  value,
  maximum,
  onChange,
}: {
  mode: ChargingMode;
  value: number;
  maximum: number;
  onChange: (value: number) => void;
}) {
  const isDragging = useRef(false);
  const progress = maximum > 0 ? Math.min(value / maximum, 1) : 0;
  const style: DialStyle = {
    "--charger-amount-dial-angle": `${progress * 360}deg`,
  };
  const valueLabel =
    mode === "unit"
      ? `${formatEnergy(value)} kWh`
      : formatCurrency(value);
  const dialClassName = [
    "charger-amount-dial",
    mode === "amount" && "is-amount",
    valueLabel.length > 8 && "is-long-value",
    valueLabel.length > 10 && "is-very-long-value",
  ]
    .filter(Boolean)
    .join(" ");

  const updateValueFromPointer = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (maximum <= 0) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - (bounds.left + bounds.width / 2);
    const y = event.clientY - (bounds.top + bounds.height / 2);
    const clockwiseAngle = (Math.atan2(x, -y) + Math.PI * 2) % (Math.PI * 2);
    const rawValue = (clockwiseAngle / (Math.PI * 2)) * maximum;
    const increment = mode === "unit" ? 0.1 : 0.01;
    const steppedValue = Math.round(rawValue / increment) * increment;
    const clampedValue = Math.max(0, Math.min(maximum, steppedValue));
    onChange(
      mode === "unit" ? clampedValue : roundCurrency(clampedValue),
    );
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (maximum <= 0) return;
    const increment = mode === "unit" ? 0.1 : 1;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      onChange(Math.min(maximum, value + increment));
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      onChange(Math.max(0, value - increment));
    } else if (event.key === "Home") {
      event.preventDefault();
      onChange(0);
    } else if (event.key === "End") {
      event.preventDefault();
      onChange(maximum);
    }
  };

  return (
    <div className="charger-amount-dial-wrap">
      <div
        className={dialClassName}
        style={style}
        role="slider"
        aria-label={mode === "unit" ? "Target energy" : "Target amount"}
        aria-valuemin={0}
        aria-valuemax={maximum}
        aria-valuenow={value}
        aria-valuetext={valueLabel}
        aria-disabled={maximum <= 0}
        tabIndex={maximum > 0 ? 0 : -1}
        onKeyDown={handleKeyDown}
        onPointerDown={(event) => {
          if (maximum <= 0) return;
          isDragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          updateValueFromPointer(event);
        }}
        onPointerMove={(event) => {
          if (isDragging.current) updateValueFromPointer(event);
        }}
        onPointerUp={() => {
          isDragging.current = false;
        }}
        onPointerCancel={() => {
          isDragging.current = false;
        }}
      >
        <img
          className="charger-amount-dial__track"
          src={dialTrackUrl}
          alt=""
          aria-hidden="true"
          width="182"
          height="182"
          draggable="false"
        />
        <img
          className="charger-amount-dial__gradient"
          src={dialGradientRingUrl}
          alt=""
          aria-hidden="true"
          width="182"
          height="182"
          draggable="false"
        />
        <img
          className="charger-amount-dial__center"
          src={dialCenterUrl}
          alt=""
          aria-hidden="true"
          width="146"
          height="146"
          draggable="false"
        />
        <span className="charger-amount-dial__value">
          <strong>
            {mode === "unit" ? formatEnergy(value) : formatCurrency(value)}
          </strong>
          {mode === "unit" && <span>kWh</span>}
        </span>
        <span className="charger-amount-dial__caption">
          {mode === "unit" ? "TARGET ENERGY" : "TARGET AMOUNT"}
        </span>
        <span className="charger-amount-dial__marker">
          <img
            src={dialMarkerOuterUrl}
            alt=""
            aria-hidden="true"
            width="22"
            height="22"
            draggable="false"
          />
          <img
            src={dialMarkerInnerUrl}
            alt=""
            aria-hidden="true"
            width="12"
            height="12"
            draggable="false"
          />
        </span>
      </div>
    </div>
  );
}

function ChargerAmount() {
  const [context, setContext] = useState<ChargingSessionContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [chargingTarget, setChargingTarget] = useState<ChargingTarget>({
    mode: "unit",
    value: 5,
  });
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const searchParams = new URLSearchParams(window.location.search);
  const stationId = searchParams.get("station");
  const connectorId = searchParams.get("connector");

  useEffect(() => {
    let active = true;

    getChargingSessionContext(stationId, connectorId)
      .then((loadedContext) => {
        if (!active) return;
        if (!loadedContext) {
          setLoadError(true);
          return;
        }
        setContext(loadedContext);
        const maximums = getChargingMaximums(
          loadedContext.walletBalance,
          loadedContext.tariff,
          loadedContext.limits,
        );
        setChargingTarget({
          mode: "unit",
          value: Math.min(5, maximums.energyKwh),
        });
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Charging session details could not be loaded.", error);
        setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [connectorId, stationId]);

  if (loading) {
    return (
      <main className="charger-amount-page">
        <div className="charger-amount-page__state" role="status">
          Loading charging session…
        </div>
      </main>
    );
  }

  if (loadError || !context) {
    return (
      <main className="charger-amount-page">
        <div className="charger-amount-page__state" role="alert">
          Charging session details are unavailable. Return to the charger and
          select an available connector.
          <a href="/maps">Back to Maps</a>
        </div>
      </main>
    );
  }

  const maximums = getChargingMaximums(
    context.walletBalance,
    context.tariff,
    context.limits,
  );
  const { mode: chargingMode, value: targetValue } = chargingTarget;
  const maximum =
    chargingMode === "unit" ? maximums.energyKwh : maximums.amount;
  const estimate = calculateSessionCostEstimate(
    chargingTarget,
    context.tariff,
    maximums,
  );
  const energyCost = estimate.energyCost;
  const totalCost = estimate.totalCost;
  const availableBalance = Number.isFinite(context.walletBalance.amount)
    ? Math.max(0, context.walletBalance.amount)
    : 0;
  const isAvailable = context.availability === "Available";

  const changeChargingMode = (mode: ChargingMode) => {
    if (mode === chargingMode) return;

    setChargingTarget({
      mode,
      value: convertChargingTarget(
        chargingTarget,
        mode,
        context.tariff,
        maximums,
      ),
    });
    setActionMessage(null);
  };

  const getPresetValue = (preset: number) =>
    chargingMode === "unit"
      ? preset
      : roundCurrency(preset * context.tariff.amountPerKwh);

  const formatPreset = (preset: number) =>
    chargingMode === "unit"
      ? `${preset} kWh`
      : formatCurrency(getPresetValue(preset));

  const isPresetAffordable = (preset: number) =>
    maximum > 0 && getPresetValue(preset) <= maximum;

  const backHref = stationId
    ? `/chargers/${encodeURIComponent(stationId)}`
    : "/maps";

  return (
    <main className="charger-amount-page">
      <div className="charger-amount-page__scroll">
        <div className="charger-amount-page__content">
          <header className="charger-amount-page__heading">
            <a href={backHref} aria-label="Back to charger details">
              <ChevronLeft size={22} strokeWidth={1.8} aria-hidden="true" />
            </a>
            <h1>Configure Charging Session</h1>
          </header>

          <ConnectorSummary context={context} />

          <section
            className="charger-amount-mode"
            aria-label="Charging target mode"
          >
            <button
              type="button"
              className={chargingMode === "unit" ? "is-active" : ""}
              aria-pressed={chargingMode === "unit"}
              onClick={() => changeChargingMode("unit")}
            >
              <Zap size={16} strokeWidth={2} aria-hidden="true" />
              Unit Based (kWh)
            </button>
            <button
              type="button"
              className={chargingMode === "amount" ? "is-active" : ""}
              aria-pressed={chargingMode === "amount"}
              onClick={() => changeChargingMode("amount")}
            >
              <IndianRupee size={14} strokeWidth={1.8} aria-hidden="true" />
              Amount Based (₹)
            </button>
          </section>

          <ChargingDial
            mode={chargingMode}
            value={targetValue}
            maximum={maximum}
            onChange={(nextValue) => {
              setChargingTarget({
                ...chargingTarget,
                value: clampChargingTarget(
                  nextValue,
                  chargingMode,
                  maximums,
                ),
              });
              setActionMessage(null);
            }}
          />

          <section
            className="charger-amount-presets"
            aria-label="Charging target presets"
          >
            {[5, 10, 20].map((preset) => (
              <button
                type="button"
                key={preset}
                className={
                  isPresetAffordable(preset) &&
                  Math.abs(targetValue - getPresetValue(preset)) < 0.01
                    ? "is-active"
                    : ""
                }
                aria-pressed={
                  isPresetAffordable(preset) &&
                  Math.abs(targetValue - getPresetValue(preset)) < 0.01
                }
                disabled={!isPresetAffordable(preset)}
                onClick={() => {
                  setChargingTarget({
                    ...chargingTarget,
                    value: getPresetValue(preset),
                  });
                  setActionMessage(null);
                }}
              >
                {formatPreset(preset)}
              </button>
            ))}
            <button
              type="button"
              className={targetValue === maximum ? "is-active" : ""}
              aria-pressed={targetValue === maximum}
              onClick={() => {
                setChargingTarget({ ...chargingTarget, value: maximum });
                setActionMessage(null);
              }}
            >
              Max
            </button>
          </section>

          <section
            className="charger-amount-breakdown"
            aria-label="Session cost estimate"
          >
            <div className="charger-amount-breakdown__item">
              <span className="charger-amount-breakdown__icon" aria-hidden="true">
                <IndianRupee size={15} strokeWidth={2} />
              </span>
              <div>
                <span>Tariff / Rate</span>
                <strong>{formatCurrency(context.tariff.amountPerKwh)} / kWh</strong>
                <small>+ GST &amp; applicable fees</small>
              </div>
            </div>
            <span className="charger-amount-breakdown__divider" aria-hidden="true" />
            <div className="charger-amount-breakdown__item">
              <span className="charger-amount-breakdown__icon" aria-hidden="true">
                <ReceiptText size={16} strokeWidth={1.8} />
              </span>
              <div>
                <span>Estimated energy cost</span>
                <strong>{formatCurrency(energyCost)}</strong>
                <small>Approx. total</small>
              </div>
            </div>
          </section>

          <section className="charger-amount-wallet" aria-label="Wallet payment">
            <CreditCard size={22} strokeWidth={1.6} aria-hidden="true" />
            <div>
              <strong>Payment: EcoPlug Wallet</strong>
              <span>Balance: {formatCurrency(availableBalance)}</span>
            </div>
            <a href="/wallet">Top up</a>
          </section>
        </div>
      </div>

      <footer className="charger-amount-action">
        <div className="charger-amount-action__total">
          <span>Total Cost</span>
          <strong>{formatCurrency(totalCost)}</strong>
        </div>
        <Button
          className="charger-amount-action__start"
          disabled={
            !isAvailable ||
            maximum <= 0 ||
            totalCost <= 0 ||
            totalCost > availableBalance
          }
          onClick={() =>
            setActionMessage(
              "Live charging isn't connected yet. No charging session was started.",
            )
          }
        >
          <Zap size={18} strokeWidth={2} aria-hidden="true" />
          Start Charging
        </Button>
        {actionMessage && (
          <p className="charger-amount-action__message" role="status">
            {actionMessage}
          </p>
        )}
      </footer>
    </main>
  );
}

export default ChargerAmount;
