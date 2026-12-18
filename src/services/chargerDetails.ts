import type {
  ChargingStation,
  ConnectorAvailability,
} from "@/data/mockStations";
import { getStations } from "@/services/stations";

export interface ChargerDetailConnector {
  id: string;
  name: string | null;
  connectorType: string | null;
  currentType: "AC" | "DC" | null;
  power: number | null;
  availability: ConnectorAvailability;
  pricePerKwh: number | null;
  lastUsed: string | null;
}

export interface ChargerDetails {
  station: ChargingStation;
  connectors: ChargerDetailConnector[];
}

export async function getChargerDetails(
  stationId: string,
): Promise<ChargerDetails | null> {
  const station = (await getStations()).find(({ id }) => id === stationId);
  if (!station) return null;

  const connectors = station.connectors.map((connector, index) => {
    const connectorPrice =
      typeof connector.pricePerKwh === "number" &&
      Number.isFinite(connector.pricePerKwh)
        ? connector.pricePerKwh
        : null;
    const stationPrice = Number.isFinite(station.pricePerKwh)
      ? station.pricePerKwh
      : null;
    const isOffline =
      station.availability === "Offline" &&
      connector.availability === "Unavailable";

    return {
      id: connector.id,
      name: connector.name?.trim() || `Connector ${index + 1}`,
      connectorType: connector.connectorType?.trim() || null,
      currentType: connector.currentType ?? null,
      power:
        Number.isFinite(connector.power) && connector.power >= 0
          ? connector.power
          : null,
      availability: isOffline ? "Offline" : connector.availability,
      pricePerKwh: connectorPrice ?? stationPrice,
      lastUsed: connector.lastUsed?.trim() || null,
    };
  });

  return { station, connectors };
}
