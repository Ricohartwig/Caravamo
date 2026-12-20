import { publicEnv } from "@/lib/env";

export const featureFlags = {
  c2c: publicEnv.NEXT_PUBLIC_ENABLE_C2C,
  rental: publicEnv.NEXT_PUBLIC_ENABLE_RENTAL,
  aiPilot: publicEnv.NEXT_PUBLIC_ENABLE_AI_PILOT,
  max15Years: publicEnv.NEXT_PUBLIC_ENABLE_MAX_15_YEARS,
  maintenanceMode: publicEnv.NEXT_PUBLIC_MAINTENANCE_MODE,
  tradeIn: publicEnv.NEXT_PUBLIC_ENABLE_TRADEIN,
} as const;

export type FeatureFlag = keyof typeof featureFlags;

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return featureFlags[flag];
}
