import type {
  ChargingLimits,
  ChargingMaximums,
  ChargingMode,
  ChargingTarget,
  SessionCostEstimate,
  ChargingTariff,
  WalletBalance,
} from "@/types/charging";

const isFiniteNumber = (value: number) => Number.isFinite(value);
const isValidTariffRate = (value: number | undefined): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;
const nonNegative = (value: number) =>
  isFiniteNumber(value) ? Math.max(0, value) : 0;

export function roundCurrency(value: number): number {
  return Math.round((nonNegative(value) + Number.EPSILON) * 100) / 100;
}

export function getMaximumAffordableEnergy(
  balance: WalletBalance,
  tariff: ChargingTariff | null,
): number {
  const amountPerKwh = tariff?.amountPerKwh;
  if (!isValidTariffRate(amountPerKwh)) return 0;
  return nonNegative(balance.amount) / amountPerKwh;
}

function getLimit(value: number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  return nonNegative(value);
}

export function getChargingMaximums(
  balance: WalletBalance,
  tariff: ChargingTariff | null,
  limits: ChargingLimits = {},
): ChargingMaximums {
  const availableBalance = nonNegative(balance.amount);
  const suppliedEnergyLimit = getLimit(limits.maxEnergyKwh);
  const suppliedAmountLimit = getLimit(limits.maxAmount);
  const amountPerKwh = tariff?.amountPerKwh;
  const maximumSpend = Math.min(
    availableBalance,
    suppliedAmountLimit ?? availableBalance,
  );

  let energyKwh = getMaximumAffordableEnergy(balance, tariff);
  if (isValidTariffRate(amountPerKwh)) {
    energyKwh = Math.min(energyKwh, maximumSpend / amountPerKwh);
  }
  if (suppliedEnergyLimit !== null) {
    energyKwh = Math.min(energyKwh, suppliedEnergyLimit);
  }

  let amount = maximumSpend;
  if (isValidTariffRate(amountPerKwh)) {
    amount = Math.min(amount, energyKwh * amountPerKwh);
  }

  return {
    energyKwh,
    amount: Math.floor(Math.max(0, amount) * 100 + 1e-8) / 100,
  };
}

export function clampChargingTarget(
  value: number,
  mode: ChargingMode,
  maximums: ChargingMaximums,
): number {
  const maximum = mode === "unit" ? maximums.energyKwh : maximums.amount;
  return Math.min(nonNegative(value), maximum);
}

export function convertChargingTarget(
  target: ChargingTarget,
  nextMode: ChargingMode,
  tariff: ChargingTariff,
  maximums: ChargingMaximums,
): number {
  if (target.mode === nextMode) {
    return clampChargingTarget(target.value, nextMode, maximums);
  }

  const amountPerKwh = tariff.amountPerKwh;
  if (!isValidTariffRate(amountPerKwh)) return 0;

  const converted =
    nextMode === "amount"
      ? roundCurrency(target.value * amountPerKwh)
      : nonNegative(target.value) / amountPerKwh;

  return clampChargingTarget(converted, nextMode, maximums);
}

export function calculateSessionCostEstimate(
  target: ChargingTarget,
  tariff: ChargingTariff | null,
  maximums: ChargingMaximums,
): SessionCostEstimate {
  const targetValue = clampChargingTarget(target.value, target.mode, maximums);
  const amountPerKwh = tariff?.amountPerKwh;
  const hasValidTariff = isValidTariffRate(amountPerKwh);
  const energyCost =
    target.mode === "amount"
      ? Math.min(maximums.amount, roundCurrency(targetValue))
      : hasValidTariff
        ? Math.min(maximums.amount, roundCurrency(targetValue * amountPerKwh))
        : 0;
  const energyKwh =
    target.mode === "unit"
      ? targetValue
      : hasValidTariff
        ? energyCost / amountPerKwh
        : null;

  return {
    energyKwh,
    energyCost,
    totalCost: energyCost,
  };
}
