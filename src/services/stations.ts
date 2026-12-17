import { mockStations } from "@/data/mockStations";
import type { ChargingStation } from "@/data/mockStations";

export async function getStations(): Promise<ChargingStation[]> {
  return mockStations;
}
