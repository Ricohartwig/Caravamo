export const SEARCH_FREQUENCIES = [
  { value: "sofort", label: "Sofort" },
  { value: "taeglich", label: "Täglich" },
  { value: "woechentlich", label: "Wöchentlich" },
  { value: "pausiert", label: "Pausiert" },
] as const;

export const LICENSE_CLASSES = ["B", "B96", "BE", "C1", "C", "Kl. 3"] as const;

export function leadStageLabel(stage: string | null): string {
  if (stage === "contacted") return "Kontaktiert";
  if (stage === "in_progress") return "In Bearbeitung";
  if (stage === "viewing_video") return "Besichtigung oder Video";
  if (stage === "offer") return "Angebot";
  if (stage === "won") return "Abgeschlossen";
  if (stage === "lost") return "Nicht zustande gekommen";
  return "Neu";
}

export function vehicleStatusLabel(status: string | null): string {
  if (status === "active") return "Aktiv";
  if (status === "reserved") return "Reserviert";
  if (status === "sold") return "Verkauft";
  return "Nicht mehr gelistet";
}

export function dealerVehicleStatusLabel(status: string | null): string {
  if (status === "draft") return "Entwurf";
  if (status === "pending") return "In Prüfung";
  if (status === "active") return "Aktiv";
  if (status === "reserved") return "Reserviert";
  if (status === "sold") return "Verkauft";
  if (status === "archived") return "Archiviert";
  return "Unbekannt";
}

export function orgRoleLabel(role: string | null): string {
  if (role === "owner") return "Inhaber";
  if (role === "location_manager") return "Filialleitung";
  if (role === "sales") return "Verkauf";
  if (role === "inventory") return "Bestand";
  if (role === "accounting") return "Buchhaltung";
  if (role === "viewer") return "Lesen";
  return "Mitglied";
}

export function appointmentKindLabel(kind: string | null): string {
  if (kind === "test_drive") return "Probefahrt";
  if (kind === "video") return "Live-Video-Walkaround";
  return "Vor-Ort-Besichtigung";
}

export function appointmentStatusLabel(status: string | null): string {
  if (status === "confirmed") return "Bestätigt";
  if (status === "cancelled") return "Abgesagt";
  if (status === "rescheduled") return "Umgebucht";
  return "Angefragt";
}

export function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/konto";
  return value;
}
