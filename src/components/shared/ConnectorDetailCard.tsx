import type { ChargerDetailConnector } from "@/services/chargerDetails";

type ConnectorDetailCardProps = {
  connector: ChargerDetailConnector;
  selected: boolean;
  onSelect: () => void;
};

function getAvailabilityClass(availability: ChargerDetailConnector["availability"]) {
  switch (availability) {
    case "Available":
      return "is-available";
    case "In Use":
      return "is-busy";
    case "Offline":
      return "is-offline";
    default:
      return "is-unavailable";
  }
}

function formatPrice(price: number | null) {
  if (price === null) return "—";

  return `${new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price)} / kWh`;
}

export default function ConnectorDetailCard({
  connector,
  selected,
  onSelect,
}: ConnectorDetailCardProps) {
  const canSelect = connector.availability === "Available";
  const connectorName = connector.name || "—";

  return (
    <button
      type="button"
      className={`charger-connector-card${selected ? " is-selected" : ""}`}
      aria-pressed={selected}
      aria-label={
        canSelect
          ? `${selected ? "Selected" : "Select"} ${connectorName}`
          : `${connectorName}, ${connector.availability}`
      }
      disabled={!canSelect}
      onClick={onSelect}
    >
      <span className="charger-connector-card__identity">
        <span className="charger-connector-card__name-type">
          <strong>{connectorName}</strong>
          <span aria-label={`Connector type: ${connector.connectorType || "not available"}`}>
            {connector.connectorType || "—"}
          </span>
        </span>
        <span className="charger-connector-card__availability">
          <span className={`charger-connector-card__status ${getAvailabilityClass(connector.availability)}`}>
            {connector.availability}
          </span>
          {canSelect && (
            <span className="charger-connector-card__radio" aria-hidden="true">
              {selected && <span />}
            </span>
          )}
        </span>
      </span>

      <span className="charger-connector-card__metrics">
        <span className="charger-connector-card__metric">
          <span>Max power</span>
          <strong>
            {connector.power === null ? "—" : `${connector.power} kW`}
          </strong>
        </span>
        <span className="charger-connector-card__metric">
          <span>Price</span>
          <strong>{formatPrice(connector.pricePerKwh)}</strong>
        </span>
        <span className="charger-connector-card__metric">
          <span>Last used</span>
          <strong>{connector.lastUsed || "—"}</strong>
        </span>
      </span>
    </button>
  );
}
