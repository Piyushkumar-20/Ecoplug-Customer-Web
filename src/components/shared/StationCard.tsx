import { Bookmark, PlugZap } from 'lucide-react';

export type ConnectorStatus = 'Available' | 'Unavailable';

export type StationConnector = {
  id: string;
  type: string;
  power: number;
  current: 'AC' | 'DC';
  status: ConnectorStatus;
};

export type StationMapMarker = 'featured' | 'whitefield' | 'itpl' | 'brookefield';

export type Station = {
  id: string;
  name: string;
  area: string;
  distance: string;
  hours: string;
  pricePerKwh: number;
  mapMarker: StationMapMarker;
  connectors: StationConnector[];
};

type StationCardProps = {
  station: Station;
  isBookmarked: boolean;
  isSelected: boolean;
  onBookmarkToggle: () => void;
  onSelect: () => void;
};

export default function StationCard({
  station,
  isBookmarked,
  isSelected,
  onBookmarkToggle,
  onSelect,
}: StationCardProps) {
  const availableCount = station.connectors.filter(
    (connector) => connector.status === 'Available',
  ).length;
  const availabilityText =
    station.connectors.length === 1
      ? 'connector available'
      : 'connectors available';

  return (
    <article className="ecoplug-station-card">
      <button
        type="button"
        className="ecoplug-station-card__select"
        aria-pressed={isSelected}
        onClick={onSelect}
      >
        <div className="ecoplug-station-card__title-row">
          <div className="ecoplug-station-card__details">
            <h2 className="ecoplug-station-card__title">{station.name}</h2>
            <p className="ecoplug-station-card__subtitle">
              {station.area} · {station.distance} · {station.hours}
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
                    connector.status === 'Available' ? ' is-available' : ''
                  }`}
                />
              ))}
            </span>
          </span>
        </div>

        <h3 className="ecoplug-station-card__connector-heading">
          Connector types ({station.connectors.length})
        </h3>
        <div className="ecoplug-station-card__connectors">
          {station.connectors.map((connector) => (
            <div className="ecoplug-connector-card" key={connector.id}>
              <div className="ecoplug-connector-card__info">
                <span className="ecoplug-connector-card__icon" aria-hidden="true">
                  <PlugZap size={22} strokeWidth={1.8} />
                </span>
                <span className="ecoplug-connector-card__name-power">
                  <span className="ecoplug-connector-card__name">{connector.type}</span>
                  <span className="ecoplug-connector-card__power">{connector.power} kW</span>
                </span>
                <span className="ecoplug-connector-card__current">{connector.current}</span>
              </div>
              <span
                className={`ecoplug-connector-card__status${
                  connector.status === 'Available' ? ' is-available' : ' is-unavailable'
                }`}
              >
                <span className="ecoplug-connector-card__status-dot" aria-hidden="true" />
                {connector.status}
              </span>
            </div>
          ))}
        </div>
      </button>

      <button
        type="button"
        className="ecoplug-station-card__bookmark"
        aria-label={`${isBookmarked ? 'Remove' : 'Save'} ${station.name} ${
          isBookmarked ? 'from' : 'to'
        } bookmarks`}
        aria-pressed={isBookmarked}
        onClick={onBookmarkToggle}
      >
        <Bookmark aria-hidden="true" size={19} strokeWidth={1.8} />
      </button>
    </article>
  );
}