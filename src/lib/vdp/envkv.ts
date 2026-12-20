export type EnvkvMode = "wltp" | "exception" | "none";

export function envkvMode(
  registrationClass: string | null | undefined,
  condition: string | null | undefined,
): EnvkvMode {
  if (registrationClass === "M1_PKW" && condition === "new") return "wltp";
  if (registrationClass === "M1_SA" || registrationClass === "SE") {
    return "exception";
  }
  return "none";
}
