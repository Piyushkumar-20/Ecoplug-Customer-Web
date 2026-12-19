import type {
  ChargingLimits,
  ChargingTariff,
  WalletBalance,
} from "@/types/charging";

export const mockChargingSessionDetails = {
  connectorId: null,
  connectorName: "Connector 1",
  connectorType: "IEC 62196 T2",
  powerKw: 7.4,
  currentType: "AC",
  stationName: "Adani OG",
  location: "Behind Tower F (LEFT)",
  availability: "Available",
} as const;

export const mockWalletBalance: WalletBalance = {
  amount: 450,
  currency: "INR",
};

export const mockChargingTariff: ChargingTariff = {
  amountPerKwh: 11.32,
  currency: "INR",
};

export const mockChargingLimits: ChargingLimits = {};
