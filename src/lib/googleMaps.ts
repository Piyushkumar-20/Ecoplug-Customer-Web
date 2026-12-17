import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

type GoogleMapsLibraries = {
  Map: typeof google.maps.Map;
  AdvancedMarkerElement: typeof google.maps.marker.AdvancedMarkerElement;
};

let configuredApiKey: string | undefined;
let librariesPromise: Promise<GoogleMapsLibraries> | undefined;

export function loadGoogleMaps(apiKey: string): Promise<GoogleMapsLibraries> {
  if (configuredApiKey && configuredApiKey !== apiKey) {
    return Promise.reject(
      new Error(
        "Google Maps has already been configured with a different API key.",
      ),
    );
  }

  if (!librariesPromise) {
    configuredApiKey = apiKey;
    setOptions({ key: apiKey, v: "weekly" });
    librariesPromise = Promise.all([
      importLibrary("maps"),
      importLibrary("marker"),
    ]).then(([mapsLibrary, markerLibrary]) => ({
      Map: mapsLibrary.Map,
      AdvancedMarkerElement: markerLibrary.AdvancedMarkerElement,
    }));
  }

  return librariesPromise;
}
