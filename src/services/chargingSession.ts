import {
  mockChargingSessionDetails,
  mockChargingLimits,
  mockChargingTariff,
  mockWalletBalance,
} from "@/data/mockChargingSession";
import type {
  ChargingLimits,
  ChargingSessionContext,
  ChargingTariff,
  WalletBalance,
} from "@/types/charging";
import { getChargerDetails } from "@/services/chargerDetails";

function getTariffFromDetails(
  details: Awaited<ReturnType<typeof getChargerDetails>>,
  connectorId: string,
): ChargingTariff | null {
  const connector = details?.connectors.find((item) => item.id === connectorId);
  if (!details || !connector) return null;

  const amountPerKwh =
    connector.pricePerKwh ?? details.station.pricePerKwh;
  if (!Number.isFinite(amountPerKwh) || amountPerKwh <= 0) return null;

  return { amountPerKwh, currency: "INR" };
}

export async function getWalletBalance(): Promise<WalletBalance> {
  return { ...mockWalletBalance };
}

export async function getChargingTariff(
  stationId: string | null,
  connectorId: string | null,
): Promise<ChargingTariff | null> {
  if (!stationId && !connectorId) return { ...mockChargingTariff };
  if (!stationId || !connectorId) return null;

  const details = await getChargerDetails(stationId);
  return getTariffFromDetails(details, connectorId);
}

export async function getChargingLimits(): Promise<ChargingLimits> {
  return { ...mockChargingLimits };
}

export async function getChargingSessionContext(
  stationId: string | null,
  connectorId: string | null,
): Promise<ChargingSessionContext | null> {
  if (!stationId && !connectorId) {
    const [walletBalance, tariff, limits] = await Promise.all([
      getWalletBalance(),
      getChargingTariff(null, null),
      getChargingLimits(),
    ]);

    if (!tariff) {
      throw new Error("The charging tariff is unavailable.");
    }

    return {
      ...mockChargingSessionDetails,
      walletBalance,
      tariff,
      limits,
    };
  }

  if (!stationId || !connectorId) return null;

  const details = await getChargerDetails(stationId);
  const connector = details?.connectors.find(
    (item) => item.id === connectorId,
  );
  const tariff = getTariffFromDetails(details, connectorId);
  if (!details || !connector) return null;
  if (!tariff) {
    throw new Error("The selected connector has no valid charging tariff.");
  }

  const [walletBalance, limits] = await Promise.all([
    getWalletBalance(),
    getChargingLimits(),
  ]);

  return {
    connectorId: connector.id,
    connectorName: connector.name || "Connector",
    connectorType: connector.connectorType || "—",
    powerKw: connector.power,
    currentType: connector.currentType,
    stationName: details.station.name,
    location: details.station.area || details.station.address,
    availability: connector.availability,
    walletBalance,
    tariff,
    limits,
  };
}
