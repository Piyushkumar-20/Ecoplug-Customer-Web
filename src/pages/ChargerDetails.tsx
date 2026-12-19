import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Info,
  Navigation,
  Share2,
  Star,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ConnectorDetailCard from "@/components/shared/ConnectorDetailCard";
import { ErrorState } from "@/components/feedback/ErrorState";
import {
  getChargerDetails,
  type ChargerDetails as ChargerDetailsData,
  type ChargerDetailConnector,
} from "@/services/chargerDetails";

type ChargerDetailsProps = {
  stationId: string;
};

type DetailsTab = "charger" | "reviews";

function getInitialTab(): DetailsTab {
  return new URLSearchParams(window.location.search).get("tab") === "reviews"
    ? "reviews"
    : "charger";
}

function StationSummary({
  details,
  onDirections,
}: {
  details: ChargerDetailsData;
  onDirections: () => void;
}) {
  const { station, connectors } = details;
  const availableCount = connectors.filter(
    (connector) => connector.availability === "Available",
  ).length;
  const leadConnector = connectors[0];

  return (
    <section className="charger-station-summary" aria-label="Station summary">
      <div className="charger-station-summary__copy">
        <h1>{station.name}</h1>
        <p>
          {[station.area, station.distance && `${station.distance} away`, station.openingHours]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="charger-station-summary__meta">
          {leadConnector && (
            <span className="charger-station-summary__type">
              {leadConnector.currentType}
              {leadConnector.power !== null && ` · ${leadConnector.power} kW`}
            </span>
          )}
          <span
            className="charger-station-summary__availability"
            role="img"
            aria-label={`${availableCount} of ${connectors.length} connectors available`}
          >
            <span className="charger-station-summary__dots" aria-hidden="true">
              {connectors.map((connector) => (
                <span
                  key={connector.id}
                  className={
                    connector.availability === "Available"
                      ? "is-available"
                      : ""
                  }
                />
              ))}
            </span>
            <strong>
              {availableCount} of {connectors.length} available
            </strong>
          </span>
        </div>
      </div>
      <button
        className="charger-station-summary__directions"
        type="button"
        aria-label={`Return to map at ${station.name}`}
        title="View this station on the map"
        onClick={onDirections}
      >
        <Navigation aria-hidden="true" size={20} strokeWidth={1.8} />
      </button>
    </section>
  );
}

function getConnectorGroups(connectors: ChargerDetailConnector[]) {
  const groupedConnectors = new Map<
    "AC" | "DC" | "Other",
    ChargerDetailConnector[]
  >();

  connectors.forEach((connector) => {
    const group = connector.currentType ?? "Other";
    groupedConnectors.set(group, [
      ...(groupedConnectors.get(group) ?? []),
      connector,
    ]);
  });

  const groupOrder = ["AC", "DC", "Other"] as const;
  return [...groupedConnectors.entries()].sort(
    ([firstGroup], [secondGroup]) =>
      groupOrder.indexOf(firstGroup) - groupOrder.indexOf(secondGroup),
  );
}

export default function ChargerDetails({ stationId }: ChargerDetailsProps) {
  const [details, setDetails] = useState<ChargerDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadAttempt, setReloadAttempt] = useState(0);
  const [tab, setTab] = useState<DetailsTab>(getInitialTab);
  const [selectedConnectorId, setSelectedConnectorId] = useState<string | null>(
    null,
  );
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getChargerDetails(stationId)
      .then((loadedDetails) => {
        if (active) setDetails(loadedDetails);
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Charger details could not be loaded.", error);
        setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadAttempt, stationId]);

  const selectedConnector = useMemo(
    () =>
      details?.connectors.find(
        (connector) => connector.id === selectedConnectorId,
      ) ?? null,
    [details, selectedConnectorId],
  );
  const connectorGroups = useMemo(
    () => (details ? getConnectorGroups(details.connectors) : []),
    [details],
  );

  const mapHref = `/maps?station=${encodeURIComponent(stationId)}`;

  const returnToMap = () => {
    window.location.assign(mapHref);
  };

  const shareCharger = async () => {
    if (!details) return;

    try {
      if (navigator.share) {
        await navigator.share({
          title: details.station.name,
          text: `Charging station: ${details.station.name}`,
          url: window.location.href,
        });
        setActionMessage("Charger details shared.");
        return;
      }

      if (!navigator.clipboard) {
        throw new Error("Sharing is not supported in this browser.");
      }

      await navigator.clipboard.writeText(window.location.href);
      setActionMessage("Charger link copied.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Charger details could not be shared.", error);
      setActionMessage("Unable to share this charger from this browser.");
    }
  };

  return (
    <main className="charger-details-screen">
      <div className="charger-details-tabs" role="tablist" aria-label="Charger details">
        <button
          type="button"
          className="charger-details-tabs__back"
          aria-label="Back to map"
          onClick={returnToMap}
        >
          <ArrowLeft aria-hidden="true" size={20} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "charger"}
          className={`charger-details-tabs__tab${tab === "charger" ? " is-active" : ""}`}
          onClick={() => setTab("charger")}
        >
          Charger
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "reviews"}
          className={`charger-details-tabs__tab${tab === "reviews" ? " is-active" : ""}`}
          onClick={() => setTab("reviews")}
        >
          Reviews
        </button>
        <span className="charger-details-tabs__spacer" />
        <button
          type="button"
          className={`charger-details-tabs__action${isBookmarked ? " is-active" : ""}`}
          aria-label={isBookmarked ? "Remove charger bookmark" : "Bookmark charger"}
          aria-pressed={isBookmarked}
          onClick={() => {
            setIsBookmarked((current) => !current);
            setActionMessage(null);
          }}
        >
          <Bookmark
            aria-hidden="true"
            size={20}
            strokeWidth={1.8}
            fill={isBookmarked ? "currentColor" : "none"}
          />
        </button>
        <button
          type="button"
          className="charger-details-tabs__action"
          aria-label="Share charger"
          onClick={() => void shareCharger()}
        >
          <Share2 aria-hidden="true" size={20} strokeWidth={1.8} />
        </button>
      </div>

      <div className="charger-details-scroll">
        {loading ? (
          <div className="charger-details-state" role="status">
            Loading charger details…
          </div>
        ) : loadError ? (
          <ErrorState
            className="charger-details-error"
            variant="page"
            title="Charger details unavailable"
            description="We couldn't load this station. Please try again."
            actionLabel="Try again"
            onRetry={() => {
              setLoadError(false);
              setLoading(true);
              setReloadAttempt((attempt) => attempt + 1);
            }}
            secondaryActionLabel="Back to Maps"
            onSecondaryAction={returnToMap}
          />
        ) : !details ? (
          <ErrorState
            className="charger-details-error"
            variant="page"
            tone="notFound"
            title="Charger not found"
            description="This charger may have been removed or the link may be incorrect."
            secondaryActionLabel="Back to Maps"
            onSecondaryAction={returnToMap}
          />
        ) : tab === "reviews" ? (
          <section className="charger-details-reviews" aria-labelledby="charger-reviews-title">
            <span className="charger-details-reviews__icon" aria-hidden="true">
              <Star size={24} strokeWidth={1.8} />
            </span>
            <h1 id="charger-reviews-title">Reviews</h1>
            <p>Reviews will appear here when review data is available.</p>
          </section>
        ) : (
          <div className="charger-details-content">
            <StationSummary details={details} onDirections={returnToMap} />
            {connectorGroups.length > 0 ? (
              connectorGroups.map(([group, connectors]) => {
                const availableCount = connectors.filter(
                  (connector) => connector.availability === "Available",
                ).length;
                const connectorTypes = [
                  ...new Set(
                    connectors
                      .map((connector) => connector.connectorType)
                      .filter((connectorType): connectorType is string =>
                        Boolean(connectorType),
                      ),
                  ),
                ];
                const powerRatings = [
                  ...new Set(
                    connectors
                      .map((connector) => connector.power)
                      .filter((power): power is number => power !== null),
                  ),
                ];
                const groupSummary =
                  connectorTypes.length === 1 && powerRatings.length === 1
                    ? `${connectorTypes[0]} · ${powerRatings[0]} kW`
                    : `${connectors.length} connector${
                        connectors.length === 1 ? "" : "s"
                      }`;

                return (
                  <section
                    className="charger-connector-section"
                    aria-labelledby={`charger-connectors-${group}`}
                    key={group}
                  >
                    <header className="charger-connector-section__heading">
                      {group !== "Other" && (
                        <span className="charger-connector-section__type">
                          {group}
                        </span>
                      )}
                      <h2 id={`charger-connectors-${group}`}>
                        {group === "Other" ? "Connectors" : `${group} charging`}
                      </h2>
                      <span>
                        {groupSummary} · {availableCount} of {connectors.length}{" "}
                        available
                      </span>
                    </header>
                    <div className="charger-connector-grid">
                      {connectors.map((connector) => (
                    <ConnectorDetailCard
                      connector={connector}
                      key={connector.id}
                      selected={selectedConnectorId === connector.id}
                      onSelect={() => {
                        setSelectedConnectorId(connector.id);
                        setActionMessage(null);
                      }}
                    />
                      ))}
                    </div>
                  </section>
                );
              })
            ) : (
              <p className="charger-details-state" role="status">
                No connector information is available for this station.
              </p>
            )}
          </div>
        )}
      </div>

      {details && !loading && !loadError && tab === "charger" && (
        <footer className="charger-details-action-bar">
          <div className="charger-details-action-bar__summary">
            <strong>
              {selectedConnector
                ? `${selectedConnector.name || "Connector"} selected`
                : "No connector selected"}
            </strong>
            <span>
              {selectedConnector
                ? "Charging start is not yet connected"
                : "Choose an available connector"}
            </span>
          </div>
          <Button
            className="charger-details-action-bar__start"
            disabled={!selectedConnector}
            onClick={() => {
              if (!selectedConnector) return;
              const params = new URLSearchParams({
                station: stationId,
                connector: selectedConnector.id,
              });
              window.location.assign(
                `/configure-charging?${params.toString()}`,
              );
            }}
          >
            <Zap aria-hidden="true" size={18} />
            Start Charging
          </Button>
          {actionMessage && (
            <p className="charger-details-action-bar__message" role="status">
              <Info aria-hidden="true" size={14} />
              {actionMessage}
            </p>
          )}
        </footer>
      )}
    </main>
  );
}
