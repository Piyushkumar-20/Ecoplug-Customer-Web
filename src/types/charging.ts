import type { ConnectorAvailability } from "@/data/mockStations";

export type ChargingMode = "unit" | "amount";

export interface WalletBalance {
  amount: number;
  currency: "INR";
}

export interface ChargingTariff {
  amountPerKwh: number;
  currency: "INR";
}

export interface ChargingLimits {
  maxEnergyKwh?: number | null;
  maxAmount?: number | null;
}

export interface ChargingTarget {
  mode: ChargingMode;
  value: number;
}

export type MaximumAffordableEnergy = number;

export interface ChargingMaximums {
  energyKwh: MaximumAffordableEnergy;
  amount: number;
}

export interface SessionCostEstimate {
  energyKwh: number | null;
  energyCost: number;
  totalCost: number;
}

export interface ChargingSessionContext {
  connectorId: string | null;
  connectorName: string;
  connectorType: string;
  powerKw: number | null;
  currentType: "AC" | "DC" | null;
  stationName: string;
  location: string;
  availability: ConnectorAvailability;
  walletBalance: WalletBalance;
  tariff: ChargingTariff;
  limits: ChargingLimits;
}
