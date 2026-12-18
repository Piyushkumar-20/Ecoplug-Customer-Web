export type StationAvailability = "Available" | "In Use" | "Offline";

export type ConnectorAvailability =
  | "Available"
  | "In Use"
  | "Unavailable"
  | "Offline";

export interface ChargingStationConnector {
  id: string;
  name?: string | null;
  connectorType: string;
  power: number;
  currentType: "AC" | "DC";
  availability: ConnectorAvailability;
  pricePerKwh?: number | null;
  lastUsed?: string | null;
}

export interface ChargingStation {
  id: string;
  name: string;
  address: string;
  area: string;
  latitude: number;
  longitude: number;
  distance: string;
  openingHours: string;
  pricePerKwh: number;
  availability: StationAvailability;
  connectors: ChargingStationConnector[];
}

/**
 * Temporary frontend fixtures. Coordinates identify real public venues, not
 * confirmed EcoPlug charger installations. Replace getStations() with the API
 * service when backend station records are available.
 */
export const mockStations: ChargingStation[] = [
  {
    id: "forum-value-mall",
    name: "Forum Value Mall",
    address: "Whitefield Main Road, Bengaluru, Karnataka 560066",
    area: "Whitefield",
    latitude: 12.959722,
    longitude: 77.747778,
    distance: "0.8 km",
    openingHours: "6 AM–11 PM",
    pricePerKwh: 16,
    availability: "Available",
    connectors: [
      {
        id: "ccs2-forum",
        connectorType: "CCS2",
        power: 60,
        currentType: "DC",
        availability: "Available",
      },
    ],
  },
  {
    id: "phoenix-marketcity",
    name: "Phoenix Marketcity",
    address: "Whitefield Main Road, Mahadevapura, Bengaluru, Karnataka 560048",
    area: "Mahadevapura",
    latitude: 12.995854,
    longitude: 77.69635,
    distance: "1.2 km",
    openingHours: "Open 24h",
    pricePerKwh: 18,
    availability: "In Use",
    connectors: [
      {
        id: "ccs2-phoenix",
        connectorType: "CCS2",
        power: 60,
        currentType: "DC",
        availability: "In Use",
      },
      {
        id: "type2-phoenix",
        connectorType: "Type 2",
        power: 22,
        currentType: "AC",
        availability: "Available",
      },
    ],
  },
  {
    id: "itpl-tech-park",
    name: "ITPL Tech Park",
    address: "Whitefield, Bengaluru, Karnataka 560066",
    area: "ITPL",
    latitude: 12.98648,
    longitude: 77.73624,
    distance: "2.1 km",
    openingHours: "Open 24h",
    pricePerKwh: 20,
    availability: "Offline",
    connectors: [
      {
        id: "ccs2-itpl",
        connectorType: "CCS2",
        power: 120,
        currentType: "DC",
        availability: "Unavailable",
      },
      {
        id: "type2-itpl",
        connectorType: "Type 2",
        power: 22,
        currentType: "AC",
        availability: "Unavailable",
      },
      {
        id: "chademo-itpl",
        connectorType: "CHAdeMO",
        power: 50,
        currentType: "DC",
        availability: "Unavailable",
      },
    ],
  },
  {
    id: "prestige-shantiniketan",
    name: "Prestige Shantiniketan",
    address: "ITPL Main Road, Thigalarapalya, Bengaluru, Karnataka 560048",
    area: "Whitefield",
    latitude: 12.991885,
    longitude: 77.72736,
    distance: "2.6 km",
    openingHours: "7 AM–10 PM",
    pricePerKwh: 17,
    availability: "Available",
    connectors: [
      {
        id: "ccs2-prestige",
        connectorType: "CCS2",
        power: 60,
        currentType: "DC",
        availability: "Available",
      },
      {
        id: "type2-prestige",
        connectorType: "Type 2",
        power: 22,
        currentType: "AC",
        availability: "Unavailable",
      },
      {
        id: "chademo-prestige",
        connectorType: "CHAdeMO",
        power: 50,
        currentType: "DC",
        availability: "Available",
      },
      {
        id: "gbt-prestige",
        connectorType: "GB/T",
        power: 30,
        currentType: "DC",
        availability: "Available",
      },
    ],
  },
];
