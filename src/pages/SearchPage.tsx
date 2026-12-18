import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, MapPin, Search, SearchX, X, Zap } from "lucide-react";
import { getStations } from "@/services/stations";
import type { ChargingStation } from "@/data/mockStations";

type SearchCategory = "location" | "station";

function getInitialQuery() {
  return new URLSearchParams(window.location.search).get("q") ?? "";
}

function getBackDestination() {
  return document.referrer && new URL(document.referrer).origin === window.location.origin
    ? null
    : "/maps";
}

export default function SearchPage() {
  const [query, setQuery] = useState(getInitialQuery);
  const [category, setCategory] = useState<SearchCategory>("location");
  const [stations, setStations] = useState<ChargingStation[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    getStations()
      .then((items) => {
        if (active) setStations(items);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const normalizedQuery = query.trim().toLocaleLowerCase();

  const results = useMemo(() => {
    if (!normalizedQuery) return [];
    return stations.filter((station) => {
      const searchableText =
        category === "location"
          ? `${station.area} ${station.address}`
          : station.name;
      return searchableText.toLocaleLowerCase().includes(normalizedQuery);
    });
  }, [category, normalizedQuery, stations]);

  const goBack = () => {
    if (window.history.length > 1 && !getBackDestination()) {
      window.history.back();
    } else {
      window.location.assign("/maps");
    }
  };

  const clearSearch = () => {
    setQuery("");
    inputRef.current?.focus();
    const url = new URL(window.location.href);
    url.searchParams.delete("q");
    window.history.replaceState({}, "", `${url.pathname}${url.search}`);
  };

  const modifySearch = () => {
    inputRef.current?.focus();
    inputRef.current?.select();
  };

  const openStation = (station: ChargingStation) => {
    window.location.assign(`/maps?station=${encodeURIComponent(station.id)}`);
  };

  return (
    <main className="ecoplug-search-page">
      <div className="ecoplug-search-page__top">
        <button
          type="button"
          className="ecoplug-search-page__back"
          aria-label="Go back"
          onClick={goBack}
        >
          <ArrowLeft aria-hidden="true" size={24} strokeWidth={2.5} />
        </button>

        <label className="ecoplug-search-page__input-shell">
          <Search aria-hidden="true" className="ecoplug-search-page__search-icon" size={22} strokeWidth={2.5} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") goBack();
            }}
            type="search"
            aria-label={category === "location" ? "Search location" : "Search station"}
            placeholder={category === "location" ? "Search location" : "Search station"}
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="ecoplug-search-page__clear"
              aria-label="Clear search"
              onClick={clearSearch}
            >
              <X aria-hidden="true" size={19} strokeWidth={3} />
            </button>
          )}
        </label>
      </div>

      <div className="ecoplug-search-page__tabs" role="tablist" aria-label="Search category">
        <button
          type="button"
          role="tab"
          aria-selected={category === "location"}
          className={category === "location" ? "is-active" : ""}
          onClick={() => setCategory("location")}
        >
          Location
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={category === "station"}
          className={category === "station" ? "is-active" : ""}
          onClick={() => setCategory("station")}
        >
          Station
        </button>
      </div>

      <section className="ecoplug-search-page__results" aria-live="polite">
        {!normalizedQuery ? (
          <div className="ecoplug-search-page__empty">
            <div className="ecoplug-search-page__empty-icon">
              <Search aria-hidden="true" size={29} strokeWidth={2.1} />
            </div>
            <h1>Search {category === "location" ? "locations" : "stations"}</h1>
            <p>Enter a {category === "location" ? "city, area or address" : "charging station name"} to find charging stations.</p>
          </div>
        ) : loading ? (
          <div className="ecoplug-search-page__status" role="status">Searching...</div>
        ) : loadError ? (
          <div className="ecoplug-search-page__empty">
            <div className="ecoplug-search-page__empty-icon"><SearchX aria-hidden="true" size={29} /></div>
            <h1>Search unavailable</h1>
            <p>We couldn't load charging stations. Please try again.</p>
            <button className="ecoplug-search-page__modify" onClick={() => window.location.reload()} type="button">Try again</button>
          </div>
        ) : results.length === 0 ? (
          <div className="ecoplug-search-page__empty">
            <div className="ecoplug-search-page__empty-icon">
              <SearchX aria-hidden="true" size={29} strokeWidth={2} />
            </div>
            <h1>No {category === "location" ? "locations" : "stations"} found</h1>
            <p>We couldn’t find “{query.trim()}”. Check the spelling or try a different search.</p>
            <button className="ecoplug-search-page__modify" onClick={modifySearch} type="button">
              Modify search
            </button>
          </div>
        ) : (
          <div className="ecoplug-search-page__result-list">
            <p className="ecoplug-search-page__result-count">{results.length} {results.length === 1 ? "result" : "results"} found</p>
            {results.map((station) => (
              <button
                type="button"
                className="ecoplug-search-page__result"
                key={station.id}
                onClick={() => openStation(station)}
              >
                <span className="ecoplug-search-page__result-icon"><MapPin aria-hidden="true" size={21} /></span>
                <span className="ecoplug-search-page__result-copy">
                  <strong>{station.name}</strong>
                  <span>{station.area} · {station.address}</span>
                </span>
                <span className="ecoplug-search-page__result-status">
                  <Zap aria-hidden="true" size={13} />
                  {station.availability}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
