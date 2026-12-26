import { BirthInfo, EphemerisSource, PalaceData } from "@/types/domain";

export interface EphemerisCalculationInput {
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  longitude: number; // East positive, e.g. 121.47
  latitude: number; // North positive, e.g. 31.23
  birthplace: string;
  calendarType: "gregorian" | "lunar";
  ephemerisSource: EphemerisSource;
}

export interface EphemerisCalculationResult {
  birthInfo: BirthInfo;
  palaces: PalaceData[];
  autoTags: string[];
  engineName: string;
}

/**
 * Cleanly isolates astronomical calculation behind an adapter interface
 * so Swiss Ephemeris, JPL DE440, or a remote API can replace the engine without UI changes.
 */
export interface EphemerisEngineAdapter {
  readonly name: string;
  calculateChart(input: EphemerisCalculationInput): EphemerisCalculationResult;
}
