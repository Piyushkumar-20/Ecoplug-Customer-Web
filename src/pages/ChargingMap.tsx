import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, LocateFixed, Minus, Plus } from "lucide-react";
import mapAvailableStation from "@/assets/map-station-available.svg";
import mapInUseStation from "@/assets/map-station-in-use.svg";
import mapOfflineStation from "@/assets/map-station-offline.svg";
import mapPinBolt from "@/assets/map-station-pin-bolt.svg";
import mapPinBody from "@/assets/map-station-pin-body.svg";
import mapPinCenter from "@/assets/map-station-pin-center.svg";
import SearchField from "@/components/shared/SearchField";
import StationCard from "@/components/shared/StationCard";
import type { ChargingStation as Station } from "@/data/mockStations";
import { loadGoogleMaps } from "@/lib/googleMaps";
import { getStations } from "@/services/stations";

const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const googleMapsMapId = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID;
const mapConfigError = !googleMapsApiKey
  ? "Google Maps API key is not configured."
  : !googleMapsMapId
    ? "Google Maps Map ID is not configured."
    : null;

type Filter = "All Stations" | "Available" | "Fast Charging";
const filterOptions: Filter[] = ["All Stations", "Available", "Fast Charging"];
const markerIcons = {
  Available: mapAvailableStation,
  "In Use": mapInUseStation,
  Offline: mapOfflineStation,
};

function hasCoordinates(
  station: Station,
): station is Station & { latitude: number; longitude: number } {
  return (
    typeof station.latitude === "number" &&
    Number.isFinite(station.latitude) &&
    station.latitude >= -90 &&
    station.latitude <= 90 &&
    typeof station.longitude === "number" &&
    Number.isFinite(station.longitude) &&
    station.longitude >= -180 &&
    station.longitude <= 180
  );
}

function createMarkerContent(station: Station, isSelected: boolean) {
  const marker = document.createElement("div");
  marker.className = `ecoplug-google-marker${isSelected ? " is-selected" : ""}`;
  marker.setAttribute("aria-hidden", "true");

  if (!isSelected) {
    const icon = document.createElement("img");
    icon.src = markerIcons[station.availability];
    icon.alt = "";
    marker.append(icon);
    return marker;
  }

  const label = document.createElement("span");
  label.className = "ecoplug-google-marker__label";
  label.textContent = station.name;
  marker.append(label);

  const pin = document.createElement("span");
  pin.className = "ecoplug-google-marker__pin";
  [
    ["ecoplug-google-marker__pin-body", mapPinBody],
    ["ecoplug-google-marker__pin-center", mapPinCenter],
    ["ecoplug-google-marker__pin-bolt", mapPinBolt],
  ].forEach(([className, source]) => {
    const image = document.createElement("img");
    image.className = className;
    image.src = source;
    image.alt = "";
    pin.append(image);
  });
  marker.append(pin);
  return marker;
}

export default function ChargingMap() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All Stations");
  const [filterOpen, setFilterOpen] = useState(false);
  const [stations, setStations] = useState<Station[]>([]);
  const [stationsLoading, setStationsLoading] = useState(true);
  const [stationsError, setStationsError] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(
    null,
  );
  const [bookmarkedStationIds, setBookmarkedStationIds] = useState<Set<string>>(
    () => new Set(),
  );
  const carouselRef = useRef<HTMLDivElement>(null);
  const carouselTrackRef = useRef<HTMLDivElement>(null);
  const mapElementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const advancedMarkerConstructorRef = useRef<
    typeof google.maps.marker.AdvancedMarkerElement | null
  >(null);
  const markersRef = useRef(
    new Map<string, google.maps.marker.AdvancedMarkerElement>(),
  );
  const markerClickHandlersRef = useRef(
    new Map<
      google.maps.marker.AdvancedMarkerElement,
      (event: google.maps.marker.AdvancedMarkerClickEvent) => void
    >(),
  );
  const lastCameraStationIdRef = useRef<string | null>(null);
  const initialBoundsFittedRef = useRef(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getStations()
      .then((loadedStations) => {
        if (active) {
          setStations(loadedStations);
          setStationsLoading(false);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error("Charging stations could not be loaded.", error);
        setStationsError(true);
        setStationsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleStations = useMemo(
    () =>
      stations.filter((station) => {
        const matchesQuery =
          `${station.name} ${station.area} ${station.address}`
          .toLowerCase()
          .includes(query.trim().toLowerCase());
        const matchesFilter =
          filter === "All Stations" ||
          (filter === "Available" && station.availability === "Available") ||
          (filter === "Fast Charging" &&
            station.connectors.some((connector) => connector.power >= 50));
        return matchesQuery && matchesFilter;
      }),
    [filter, query, stations],
  );

  const selectedStation =
    visibleStations.find((station) => station.id === selectedStationId) ??
    visibleStations[0];
  const selectedIndex = selectedStation
    ? visibleStations.findIndex((station) => station.id === selectedStation.id)
    : -1;

  useEffect(() => {
    if (!mapElementRef.current || !googleMapsApiKey || !googleMapsMapId) {
      return;
    }

    let cancelled = false;
    const previousAuthFailure = window.gm_authFailure;
    const handleAuthFailure = () => {
      previousAuthFailure?.();
      setMapError(
        "Google Maps authentication failed. Check the API key and Maps JavaScript API access.",
      );
    };
    window.gm_authFailure = handleAuthFailure;

    void loadGoogleMaps(googleMapsApiKey)
      .then(({ Map: GoogleMap, AdvancedMarkerElement }) => {
        if (cancelled || !mapElementRef.current) return;

        advancedMarkerConstructorRef.current = AdvancedMarkerElement;
        mapRef.current = new GoogleMap(mapElementRef.current, {
          mapId: googleMapsMapId,
          zoom: 12,
          disableDefaultUI: true,
          clickableIcons: false,
          gestureHandling: "greedy",
        });
        setMapReady(true);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Google Maps failed to load.", error);
        setMapError(
          "Google Maps could not be loaded. Check the API key, enabled Maps JavaScript API, and Map ID configuration.",
        );
      });

    return () => {
      cancelled = true;
      if (window.gm_authFailure === handleAuthFailure) {
        window.gm_authFailure = previousAuthFailure;
      }
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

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

  const selectStation = useCallback(
    (station: Station) => {
      setSelectedStationId(station.id);

      const stationIndex = visibleStations.findIndex(
        (visibleStation) => visibleStation.id === station.id,
      );
      const selectedCard = carouselTrackRef.current?.children.item(stationIndex);
      if (selectedCard instanceof HTMLElement && carouselRef.current) {
        const cardBox = selectedCard.getBoundingClientRect();
        const carouselBox = carouselRef.current.getBoundingClientRect();
        carouselRef.current.scrollTo({
          left:
            carouselRef.current.scrollLeft +
            cardBox.left -
            carouselBox.left -
            20,
          behavior: "auto",
        });
      }
    },
    [visibleStations],
  );

  useEffect(() => {
    const map = mapRef.current;
    const AdvancedMarkerElement = advancedMarkerConstructorRef.current;
    if (!mapReady || !map || !AdvancedMarkerElement) return;

    const markers = markersRef.current;
    const clickHandlers = markerClickHandlersRef.current;
    clickHandlers.forEach((handler, marker) => {
      marker.removeEventListener("gmp-click", handler);
    });
    clickHandlers.clear();
    markers.forEach((marker) => {
      marker.map = null;
    });
    markers.clear();

    const locatedStations = visibleStations.filter(hasCoordinates);
    locatedStations.forEach((station) => {
      const marker = new AdvancedMarkerElement({
        map,
        position: { lat: station.latitude, lng: station.longitude },
        title: station.name,
        gmpClickable: true,
      });
      marker.append(createMarkerContent(station, false));
      const handleMarkerClick = () => selectStation(station);
      marker.addEventListener("gmp-click", handleMarkerClick);
      clickHandlers.set(marker, handleMarkerClick);
      markers.set(station.id, marker);
    });

    if (!initialBoundsFittedRef.current && locatedStations.length > 0) {
      if (locatedStations.length > 1) {
        const bounds = new google.maps.LatLngBounds();
        locatedStations.forEach((station) => {
          bounds.extend({ lat: station.latitude, lng: station.longitude });
        });
        map.fitBounds(bounds, 48);
      } else {
        map.setCenter({
          lat: locatedStations[0].latitude,
          lng: locatedStations[0].longitude,
        });
        map.setZoom(15);
      }
      initialBoundsFittedRef.current = true;
    }

    return () => {
      clickHandlers.forEach((handler, marker) => {
        marker.removeEventListener("gmp-click", handler);
      });
      clickHandlers.clear();
      markers.forEach((marker) => {
        marker.map = null;
      });
      markers.clear();
    };
  }, [mapReady, visibleStations, selectStation]);

  useEffect(() => {
    if (!mapReady || !selectedStation) return;

    markersRef.current.forEach((marker, stationId) => {
      const station = visibleStations.find((item) => item.id === stationId);
      if (station) {
        marker.replaceChildren(
          createMarkerContent(
            station,
            station.id === selectedStation.id,
          ),
        );
        marker.zIndex = station.id === selectedStation.id ? 1000 : 1;
      }
    });
    if (
      hasCoordinates(selectedStation) &&
      lastCameraStationIdRef.current !== selectedStation.id
    ) {
      lastCameraStationIdRef.current = selectedStation.id;
      mapRef.current?.panTo({
        lat: selectedStation.latitude,
        lng: selectedStation.longitude,
      });
      mapRef.current?.setZoom(16);
    }
  }, [mapReady, selectedStation, visibleStations]);

  const zoomMap = (amount: number) => {
    const currentZoom = mapRef.current?.getZoom();
    if (currentZoom !== undefined) {
      mapRef.current?.setZoom(Math.max(3, Math.min(20, currentZoom + amount)));
    }
  };

  const recenterMap = () => {
    const map = mapRef.current;
    const locatedStations = visibleStations.filter(hasCoordinates);
    if (!map || locatedStations.length === 0) return;

    if (locatedStations.length === 1) {
      map.panTo({
        lat: locatedStations[0].latitude,
        lng: locatedStations[0].longitude,
      });
      map.setZoom(15);
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    locatedStations.forEach((station) => {
      bounds.extend({ lat: station.latitude, lng: station.longitude });
    });
    map.fitBounds(bounds, 48);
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
        <div
          className="ecoplug-google-map"
          ref={mapElementRef}
          aria-label="Interactive Google map"
        />
        <div
          className="ecoplug-map-controls"
          role="group"
          aria-label="Map controls"
        >
          <button
            type="button"
            className="ecoplug-map-control"
            aria-label="Zoom in"
            title="Zoom in"
            disabled={!mapReady}
            onClick={() => zoomMap(1)}
          >
            <Plus aria-hidden="true" size={20} />
          </button>
          <button
            type="button"
            className="ecoplug-map-control"
            aria-label="Zoom out"
            title="Zoom out"
            disabled={!mapReady}
            onClick={() => zoomMap(-1)}
          >
            <Minus aria-hidden="true" size={20} />
          </button>
          <button
            type="button"
            className="ecoplug-map-control"
            aria-label="Recenter map"
            title="Recenter map"
            disabled={!mapReady || visibleStations.length === 0}
            onClick={recenterMap}
          >
            <LocateFixed aria-hidden="true" size={19} />
          </button>
        </div>
        {(mapError ||
          mapConfigError ||
          stationsError ||
          (mapReady && !visibleStations.some(hasCoordinates))) && (
          <div
            className="ecoplug-map-message"
            role={mapError || mapConfigError || stationsError ? "alert" : "status"}
          >
            {mapError ??
              mapConfigError ??
              (stationsError
                ? "Charging stations could not be loaded. Please try again later."
                : null) ??
              "Station locations are unavailable. Station data must include latitude and longitude."}
          </div>
        )}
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
      </section>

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
            {stationsLoading
              ? "Loading charging stations..."
              : stationsError
                ? "Charging stations are unavailable."
                : "No stations match your search or filters."}
          </p>
        )}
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
      </section>
    </main>
  );
}
