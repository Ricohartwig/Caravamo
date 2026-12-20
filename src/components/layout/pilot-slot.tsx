import { featureFlags } from "@/lib/feature-flags";

export function PilotSlot() {
  if (!featureFlags.aiPilot) {
    return null;
  }

  return (
    <div className="fixed right-4 bottom-24 z-30">
      <button
        type="button"
        className="bg-primary text-primary-foreground rounded-full px-4 py-3 text-sm font-medium shadow-lg"
      >
        Caravamo Pilot
      </button>
    </div>
  );
}
