import type {
  ActiveChargingSession,
  CompletedChargingSession,
} from "@/types/charging";

const sessionMetrics = {
  id: "preview-session",
  stationName: "EcoPlug Charging Hub",
  location: "Bandra West, Mumbai",
  connectorName: "Connector 02",
  connectorId: "EP-CH-2048",
  connectorType: "Type 2",
  powerKw: 22,
  batteryPercent: 66,
  energyDeliveredKwh: 18.4,
  chargingCost: 248,
  elapsedSeconds: 798,
  co2SavedKg: 4.6,
};

const completed: CompletedChargingSession = {
  ...sessionMetrics,
  status: "completed",
  startingBatteryPercent: 34,
  totalPaid: 287.68,
  paidAt: "12 May 2025, 6:42 PM",
  paymentMethod: "EcoPlug Wallet",
  transactionId: "EP-20250512-002048",
  startedAt: "12 May 2025, 6:29 PM",
  endedAt: "12 May 2025, 6:42 PM",
  tariffPerKwh: 13.25,
  energyCost: 243.8,
  taxAmount: 43.88,
};

export const chargingSessionPreview = {
  active: {
    ...sessionMetrics,
    status: "charging",
  } satisfies ActiveChargingSession,
  completed,
};
