export type ConnectPlaceholder = {
  enabled: boolean;
  accountId: string | null;
  note: string;
};

export function stripeConnectPlaceholder(accountId: string | null, rentalEnabled: boolean): ConnectPlaceholder {
  return {
    enabled: rentalEnabled,
    accountId,
    note: rentalEnabled
      ? "Stripe Connect ist für Vermietung und Split-Auszahlungen vorbereitet. Es gibt kein eigenes Treuhandkonto."
      : "Stripe Connect bleibt hinter dem Miet-Flag.",
  };
}

export function stripeIdentityPlaceholder(required: boolean) {
  return {
    required,
    note: "Stripe Identity ist die optionale Ausweisprüfung für Händler und C2C.",
  };
}
