import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import mapAvailableStation from "@/assets/map-station-available.svg";
import mapInUseStation from "@/assets/map-station-in-use.svg";
import mapOfflineStation from "@/assets/map-station-offline.svg";
import mapPinBolt from "@/assets/map-station-pin-bolt.svg";
import mapPinBody from "@/assets/map-station-pin-body.svg";
import mapPinCenter from "@/assets/map-station-pin-center.svg";
import mapPinShadow from "@/assets/map-station-pin-shadow.svg";
import mapSelectedHaloInner from "@/assets/map-station-halo-inner.svg";
import mapSelectedHaloOuter from "@/assets/map-station-halo-outer.svg";
import mapRoads from "@/assets/map-roads.svg";
import mapWaterAndParks from "@/assets/map-water-and-parks.svg";
import SearchField from "@/components/shared/SearchField";
import StationCard, { type Station } from "@/components/shared/StationCard";

const stations: Station[] = [
  {
    id: "forum-value-mall",
    name: "Forum Value Mall",
    area: "Whitefield",
    distance: "0.8 km",
    hours: "6 AM–11 PM",
    pricePerKwh: 16,
    mapMarker: "featured",
    connectors: [
      {
        id: "ccs2-1",
        type: "CCS2",
        power: 60,
        current: "DC",
        status: "Available",
      },
    ],
  },
  {
    id: "phoenix-marketcity",
    name: "Phoenix Marketcity",
    area: "Whitefield",
    distance: "1.2 km",
    hours: "Open 24h",
    pricePerKwh: 18,
    mapMarker: "whitefield",
    connectors: [
      {
        id: "ccs2-2",
        type: "CCS2",
        power: 60,
        current: "DC",
        status: "Available",
      },
      {
        id: "type2-2",
        type: "Type 2",
        power: 22,
        current: "AC",
        status: "Available",
      },
    ],
  },
  {
    id: "itpl-tech-park",
    name: "ITPL Tech Park",
    area: "ITPL",
    distance: "2.1 km",
    hours: "Open 24h",
    pricePerKwh: 20,
    mapMarker: "itpl",
    connectors: [
      {
        id: "ccs2-3",
        type: "CCS2",
        power: 120,
        current: "DC",
        status: "Available",
      },
      {
        id: "type2-3",
        type: "Type 2",
        power: 22,
        current: "AC",
        status: "Unavailable",
      },
      {
        id: "chademo-3",
        type: "CHAdeMO",
        power: 50,
        current: "DC",
        status: "Available",
      },
    ],
  },
  {
    id: "brookefield-hub",
    name: "Brookefield Hub",
    area: "Brookefield",
    distance: "2.6 km",
    hours: "7 AM–10 PM",
    pricePerKwh: 17,
    mapMarker: "brookefield",
    connectors: [
      {
        id: "ccs2-4",
        type: "CCS2",
        power: 60,
        current: "DC",
        status: "Available",
      },
      {
        id: "type2-4",
        type: "Type 2",
        power: 22,
        current: "AC",
        status: "Available",
      },
      {
        id: "chademo-4",
        type: "CHAdeMO",
        power: 50,
        current: "DC",
        status: "Unavailable",
      },
      {
        id: "gbt-4",
        type: "GB/T",
        power: 30,
        current: "DC",
        status: "Available",
      },
    ],
  },
];

type Filter = "All Stations" | "Available" | "Fast Charging";
const filterOptions: Filter[] = ["All Stations", "Available", "Fast Charging"];

export default function ChargingMap() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All Stations");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState(stations[0].id);
  const [bookmarkedStationIds, setBookmarkedStationIds] = useState<Set<string>>(
    () => new Set(),
  );
  const carouselRef = useRef<HTMLDivElement>(null);
  const carouselTrackRef = useRef<HTMLDivElement>(null);

  const visibleStations = useMemo(
    () =>
      stations.filter((station) => {
        const matchesQuery = `${station.name} ${station.area}`
          .toLowerCase()
          .includes(query.trim().toLowerCase());
        const matchesFilter =
          filter === "All Stations" ||
          (filter === "Available" &&
            station.connectors.some(
              (connector) => connector.status === "Available",
            )) ||
          (filter === "Fast Charging" &&
            station.connectors.some((connector) => connector.power >= 50));
        return matchesQuery && matchesFilter;
      }),
    [filter, query],
  );

  const selectedStation =
    visibleStations.find((station) => station.id === selectedStationId) ??
    visibleStations[0];
  const selectedIndex = selectedStation
    ? visibleStations.findIndex((station) => station.id === selectedStation.id)
    : -1;

  useEffect(() => {
    if (
      selectedIndex < 0 ||
      !carouselRef.current ||
      !carouselTrackRef.current
    ) {
      return;
    }

    const selectedCard = carouselTrackRef.current.children.item(selectedIndex);
    if (selectedCard instanceof HTMLElement) {
      const selectedCardBox = selectedCard.getBoundingClientRect();
      const carouselBox = carouselRef.current.getBoundingClientRect();
      carouselRef.current.scrollTo({
        left:
          carouselRef.current.scrollLeft +
          selectedCardBox.left -
          carouselBox.left -
          20,
        behavior: "auto",
      });
    }
  }, [selectedIndex]);

  const selectStation = (station: Station) => {
    setSelectedStationId(station.id);
  };

  const moveStation = (direction: -1 | 1) => {
    const nextStation = visibleStations[selectedIndex + direction];
    if (nextStation) {
      selectStation(nextStation);
    }
  };

  const toggleBookmark = (stationId: string) => {
    setBookmarkedStationIds((current) => {
      const next = new Set(current);
      if (next.has(stationId)) {
        next.delete(stationId);
      } else {
        next.add(stationId);
      }
      return next;
    });
  };

  const handleCarouselScroll = () => {
    if (!carouselRef.current || !carouselTrackRef.current) {
      return;
    }

    const firstCard = carouselTrackRef.current.children.item(0);
    if (!(firstCard instanceof HTMLElement)) {
      return;
    }

    const cardStep = firstCard.getBoundingClientRect().width + 8;
    const nextStation =
      visibleStations[Math.round(carouselRef.current.scrollLeft / cardStep)];
    if (nextStation && nextStation.id !== selectedStation?.id) {
      setSelectedStationId(nextStation.id);
    }
  };

  return (
    <main className="ecoplug-map-screen">
      <section className="ecoplug-map-canvas" aria-label="Charging station map">
        <div className="ecoplug-map-blocks" aria-hidden="true">
          <span className="ecoplug-map-block ecoplug-map-block--one" />
          <span className="ecoplug-map-block ecoplug-map-block--two" />
          <span className="ecoplug-map-block ecoplug-map-block--three" />
          <span className="ecoplug-map-block ecoplug-map-block--four" />
          <span className="ecoplug-map-block ecoplug-map-block--five" />
          <span className="ecoplug-map-block ecoplug-map-block--six" />
          <span className="ecoplug-map-block ecoplug-map-block--seven" />
          <span className="ecoplug-map-block ecoplug-map-block--eight" />
          <span className="ecoplug-map-block ecoplug-map-block--nine" />
          <span className="ecoplug-map-block ecoplug-map-block--ten" />
        </div>

        <img
          className="ecoplug-map-water"
          src={mapWaterAndParks}
          alt=""
          aria-hidden="true"
          draggable="false"
        />
        <img
          className="ecoplug-map-roads"
          src={mapRoads}
          alt=""
          aria-hidden="true"
          draggable="false"
        />

        <div className="ecoplug-map-area-labels" aria-hidden="true">
          <span className="ecoplug-map-area-label ecoplug-map-area-label--whitefield">
            WHITEFIELD
          </span>
          <span className="ecoplug-map-area-label ecoplug-map-area-label--itpl">
            ITPL
          </span>
          <span className="ecoplug-map-area-label ecoplug-map-area-label--brookefield">
            BROOKEFIELD
          </span>
          <span className="ecoplug-map-area-label ecoplug-map-area-label--kundalahalli">
            KUNDALAHALLI
          </span>
          <span className="ecoplug-map-area-label ecoplug-map-area-label--lake">
            VARTHUR LAKE
          </span>
        </div>

        <div className="ecoplug-map-markers">
          {visibleStations
            .filter((station) => station.mapMarker !== "featured")
            .map((station) => (
              <button
                key={station.id}
                type="button"
                className={`ecoplug-map-marker ecoplug-map-marker--${station.mapMarker}`}
                aria-label={`Select ${station.name}`}
                aria-pressed={selectedStation?.id === station.id}
                onClick={() => selectStation(station)}
              >
                <img src={mapAvailableStation} alt="" draggable="false" />
              </button>
            ))}
          <span
            className="ecoplug-map-status-marker ecoplug-map-status-marker--in-use"
            role="img"
            aria-label="Charging station in use"
          >
            <img src={mapInUseStation} alt="" draggable="false" />
          </span>
          <span
            className="ecoplug-map-status-marker ecoplug-map-status-marker--offline"
            role="img"
            aria-label="Offline charging station"
          >
            <img src={mapOfflineStation} alt="" draggable="false" />
          </span>
        </div>

        {selectedStation && (
          <div
            className={`ecoplug-map-selection ecoplug-map-selection--${selectedStation.mapMarker}`}
            aria-hidden="true"
          >
            <img
              className="ecoplug-map-selection__halo-outer"
              src={mapSelectedHaloOuter}
              alt=""
              draggable="false"
            />
            <img
              className="ecoplug-map-selection__halo-inner"
              src={mapSelectedHaloInner}
              alt=""
              draggable="false"
            />
            <img
              className="ecoplug-map-selection__shadow"
              src={mapPinShadow}
              alt=""
              draggable="false"
            />
            <img
              className="ecoplug-map-selection__pin-body"
              src={mapPinBody}
              alt=""
              draggable="false"
            />
            <img
              className="ecoplug-map-selection__pin-center"
              src={mapPinCenter}
              alt=""
              draggable="false"
            />
            <img
              className="ecoplug-map-selection__pin-bolt"
              src={mapPinBolt}
              alt=""
              draggable="false"
            />
            <span className="ecoplug-map-selection__label">
              {selectedStation.name}
            </span>
          </div>
        )}
      </section>

      <div className="ecoplug-map-search">
        <SearchField
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFilterClick={() => setFilterOpen((open) => !open)}
          filterActive={filter !== "All Stations"}
          aria-label="Search stations or locations"
          containerClassName="ecoplug-map-search__field"
        />
        {filterOpen && (
          <div
            className="ecoplug-map-filter-menu"
            role="group"
            aria-label="Filter charging stations"
          >
            {filterOptions.map((option) => (
              <button
                key={option}
                type="button"
                className={`ecoplug-map-filter-menu__option${filter === option ? " is-active" : ""}`}
                aria-pressed={filter === option}
                onClick={() => {
                  setFilter(option);
                  setFilterOpen(false);
                }}
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>

      <section
        className="ecoplug-map-carousel"
        aria-label="Nearby charging stations"
      >
        {visibleStations.length > 0 ? (
          <div
            className="ecoplug-map-carousel__viewport"
            ref={carouselRef}
            onScroll={handleCarouselScroll}
          >
            <div className="ecoplug-map-carousel__track" ref={carouselTrackRef}>
              {visibleStations.map((station) => (
                <StationCard
                  key={station.id}
                  station={station}
                  isBookmarked={bookmarkedStationIds.has(station.id)}
                  isSelected={selectedStation?.id === station.id}
                  onBookmarkToggle={() => toggleBookmark(station.id)}
                  onSelect={() => selectStation(station)}
                />
              ))}
            </div>
          </div>
        ) : (
          <p className="ecoplug-map-empty">
            No stations match your search or filters.
          </p>
        )}
      </section>

      <div className="ecoplug-map-carousel-controls">
        <button
          type="button"
          className="ecoplug-map-carousel-control"
          aria-label="Previous station"
          disabled={selectedIndex <= 0}
          onClick={() => moveStation(-1)}
        >
          <ChevronLeft aria-hidden="true" size={16} strokeWidth={1.8} />
        </button>
        <button
          type="button"
          className="ecoplug-map-carousel-control"
          aria-label="Next station"
          disabled={
            selectedIndex < 0 || selectedIndex === visibleStations.length - 1
          }
          onClick={() => moveStation(1)}
        >
          <ChevronRight aria-hidden="true" size={16} strokeWidth={1.8} />
        </button>
      </div>

      {visibleStations.length > 0 && (
        <div
          className="ecoplug-map-pagination"
          role="status"
          aria-label={`Station ${selectedIndex + 1} of ${visibleStations.length}`}
        >
          {visibleStations.map((station, index) => (
            <span
              key={station.id}
              className={`ecoplug-map-pagination__dot${index === selectedIndex ? " is-active" : ""}`}
            />
          ))}
        </div>
      )}
    </main>
  );
}
