import { Bookmark, PlugZap } from 'lucide-react';
import type { ChargingStation } from '@/data/mockStations';

type StationCardProps = {
  station: ChargingStation;
  isBookmarked: boolean;
  isSelected: boolean;
  onBookmarkToggle: () => void;
};

export default function StationCard({
  station,
  isBookmarked,
  isSelected,
  onBookmarkToggle,
}: StationCardProps) {
  const availableCount = station.connectors.filter(
    (connector) => connector.availability === 'Available',
  ).length;
  const availabilityText =
    station.connectors.length === 1
      ? 'connector available'
      : 'connectors available';
  const connectorLayout =
    station.connectors.length === 1
      ? 'is-single'
      : station.connectors.length === 2
        ? 'is-pair'
        : 'is-scrollable';

  return (
    <article className="ecoplug-station-card">
      <a
        href={`/chargers/${encodeURIComponent(station.id)}`}
        className="ecoplug-station-card__select"
        aria-label={`View charger details for ${station.name}`}
        aria-current={isSelected ? "location" : undefined}
      >
        <div className="ecoplug-station-card__title-row">
          <div className="ecoplug-station-card__details">
            <h2 className="ecoplug-station-card__title">{station.name}</h2>
            <p className="ecoplug-station-card__subtitle">
              {station.area} · {station.distance} · {station.openingHours}
            </p>
          </div>
        </div>

        <div className="ecoplug-station-card__price-row">
          <span className="ecoplug-station-card__price">
            <strong>₹{station.pricePerKwh}</strong>
            <span>/kWh</span>
          </span>
          <span className="ecoplug-station-card__availability">
            <span className="ecoplug-station-card__availability-copy">
              {availableCount} of {station.connectors.length} {availabilityText}
            </span>
            <span
              className="ecoplug-station-card__progress"
              role="img"
              aria-label={`${availableCount} of ${station.connectors.length} connectors available`}
            >
              {station.connectors.map((connector) => (
                <span
                  key={connector.id}
                  className={`ecoplug-station-card__progress-segment${
                    connector.availability === 'Available' ? ' is-available' : ''
                  }`}
                />
              ))}
            </span>
          </span>
        </div>

        <h3 className="ecoplug-station-card__connector-heading">
          Connector types ({station.connectors.length})
        </h3>
        <div
          className={`ecoplug-station-card__connectors ${connectorLayout}`}
        >
          {station.connectors.map((connector) => (
            <div className="ecoplug-connector-card" key={connector.id}>
              <div className="ecoplug-connector-card__info">
                <span className="ecoplug-connector-card__icon" aria-hidden="true">
                  <PlugZap size={18} strokeWidth={1.8} />
                </span>
                <span className="ecoplug-connector-card__name-power">
                  <span className="ecoplug-connector-card__name">
                    {connector.connectorType}
                  </span>
                  <span className="ecoplug-connector-card__power">{connector.power} kW</span>
                </span>
                <span className="ecoplug-connector-card__current">
                  {connector.currentType}
                </span>
              </div>
              <span
                className={`ecoplug-connector-card__status${
                  connector.availability === 'Available'
                    ? ' is-available'
                    : ' is-unavailable'
                }`}
              >
                <span className="ecoplug-connector-card__status-dot" aria-hidden="true" />
                {connector.availability}
              </span>
            </div>
          ))}
        </div>
      </a>

      <button
        type="button"
        className="ecoplug-station-card__bookmark"
        aria-label={`${isBookmarked ? 'Remove' : 'Save'} ${station.name} ${
          isBookmarked ? 'from' : 'to'
        } bookmarks`}
        aria-pressed={isBookmarked}
        onClick={(event) => {
          event.stopPropagation();
          onBookmarkToggle();
        }}
      >
        <Bookmark aria-hidden="true" size={17} strokeWidth={1.8} />
      </button>
    </article>
  );
}