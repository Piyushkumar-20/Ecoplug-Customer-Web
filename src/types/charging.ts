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

export interface ChargingSessionMetrics {
  id: string;
  stationName: string;
  location: string;
  connectorName: string;
  connectorId: string;
  connectorType: string;
  powerKw: number | null;
  batteryPercent: number;
  energyDeliveredKwh: number;
  chargingCost: number;
  elapsedSeconds: number;
  co2SavedKg: number;
}

export interface ActiveChargingSession extends ChargingSessionMetrics {
  status: "charging";
}

export interface CompletedChargingSession extends ChargingSessionMetrics {
  status: "completed";
  startingBatteryPercent: number;
  totalPaid: number;
  paidAt: string;
  paymentMethod: string;
  transactionId: string;
  startedAt: string;
  endedAt: string;
  tariffPerKwh: number;
  energyCost: number;
  taxAmount: number;
  receiptUrl?: string | null;
}

export type ChargingSession =
  | ActiveChargingSession
  | CompletedChargingSession;
