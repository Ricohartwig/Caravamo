import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
  value === "" || value === undefined ? undefined : value;

const optionalString = z.preprocess(
  emptyToUndefined,
  z.string().min(1).optional(),
);

const optionalUrl = z.preprocess(emptyToUndefined, z.string().url().optional());

const featureFlag = z.preprocess(
  (value) => {
    if (value === undefined || value === "") {
      return "false";
    }
    return value;
  },
  z
    .enum(["true", "false", "1", "0"])
    .transform((value) => value === "true" || value === "1"),
);

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: optionalUrl,
  NEXT_PUBLIC_SUPABASE_URL: optionalUrl,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalString,
  NEXT_PUBLIC_R2_PUBLIC_CDN_URL: optionalUrl,
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: optionalString,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: optionalString,
  NEXT_PUBLIC_ENABLE_C2C: featureFlag,
  NEXT_PUBLIC_ENABLE_RENTAL: featureFlag,
  NEXT_PUBLIC_ENABLE_AI_PILOT: featureFlag,
  NEXT_PUBLIC_ENABLE_MAX_15_YEARS: featureFlag,
  NEXT_PUBLIC_MAINTENANCE_MODE: featureFlag,
  NEXT_PUBLIC_ENABLE_TRADEIN: featureFlag,
});

const serverEnvSchema = publicEnvSchema.extend({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  ENABLE_DESIGN_SYSTEM: featureFlag,
  SUPABASE_SERVICE_ROLE_KEY: optionalString,
  SUPABASE_PROJECT_REGION: optionalString,
  R2_ACCOUNT_ID: optionalString,
  R2_ACCESS_KEY_ID: optionalString,
  R2_SECRET_ACCESS_KEY: optionalString,
  R2_PUBLIC_BUCKET: optionalString,
  R2_PRIVATE_BUCKET: optionalString,
  R2_ENDPOINT: optionalUrl,
  STRIPE_SECRET_KEY: optionalString,
  STRIPE_WEBHOOK_SECRET: optionalString,
  EINVOICE_WEBHOOK_URL: optionalUrl,
  EINVOICE_WEBHOOK_SECRET: optionalString,
  EINVOICE_PROVIDER_API_KEY: optionalString,
  TURNSTILE_SECRET_KEY: optionalString,
  RESEND_API_KEY: optionalString,
  MAIL_FROM: optionalString,
  CRON_SECRET: optionalString,
  AI_API_KEY: optionalString,
  AI_BASE_URL: optionalUrl,
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

function readPublicEnvInput() {
  return {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_R2_PUBLIC_CDN_URL: process.env.NEXT_PUBLIC_R2_PUBLIC_CDN_URL,
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    NEXT_PUBLIC_ENABLE_C2C: process.env.NEXT_PUBLIC_ENABLE_C2C,
    NEXT_PUBLIC_ENABLE_RENTAL: process.env.NEXT_PUBLIC_ENABLE_RENTAL,
    NEXT_PUBLIC_ENABLE_AI_PILOT: process.env.NEXT_PUBLIC_ENABLE_AI_PILOT,
    NEXT_PUBLIC_ENABLE_MAX_15_YEARS:
      process.env.NEXT_PUBLIC_ENABLE_MAX_15_YEARS,
    NEXT_PUBLIC_MAINTENANCE_MODE: process.env.NEXT_PUBLIC_MAINTENANCE_MODE,
    NEXT_PUBLIC_ENABLE_TRADEIN: process.env.NEXT_PUBLIC_ENABLE_TRADEIN,
  };
}

function formatEnvError(scope: string, error: z.ZodError): string {
  const details = error.issues
    .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
    .join("; ");
  return `Ungültige ${scope}-Umgebungsvariablen: ${details}`;
}

function parsePublicEnv(): PublicEnv {
  const parsed = publicEnvSchema.safeParse(readPublicEnvInput());
  if (!parsed.success) {
    throw new Error(formatEnvError("öffentlichen", parsed.error));
  }
  return parsed.data;
}

function parseServerEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse({
    ...readPublicEnvInput(),
    NODE_ENV: process.env.NODE_ENV,
    ENABLE_DESIGN_SYSTEM: process.env.ENABLE_DESIGN_SYSTEM,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    SUPABASE_PROJECT_REGION: process.env.SUPABASE_PROJECT_REGION,
    R2_ACCOUNT_ID: process.env.R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY,
    R2_PUBLIC_BUCKET: process.env.R2_PUBLIC_BUCKET,
    R2_PRIVATE_BUCKET: process.env.R2_PRIVATE_BUCKET,
    R2_ENDPOINT: process.env.R2_ENDPOINT,
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
    EINVOICE_WEBHOOK_URL: process.env.EINVOICE_WEBHOOK_URL,
    EINVOICE_WEBHOOK_SECRET: process.env.EINVOICE_WEBHOOK_SECRET,
    EINVOICE_PROVIDER_API_KEY: process.env.EINVOICE_PROVIDER_API_KEY,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    MAIL_FROM: process.env.MAIL_FROM,
    CRON_SECRET: process.env.CRON_SECRET,
    AI_API_KEY: process.env.AI_API_KEY,
    AI_BASE_URL: process.env.AI_BASE_URL,
  });

  if (!parsed.success) {
    throw new Error(formatEnvError("Server-", parsed.error));
  }

  return parsed.data;
}

export const publicEnv = parsePublicEnv();

export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() darf nur serverseitig aufgerufen werden.");
  }
  return parseServerEnv();
}

export function isDesignSystemEnabled(): boolean {
  const serverEnv = getServerEnv();
  return (
    serverEnv.NODE_ENV !== "production" ||
    serverEnv.ENABLE_DESIGN_SYSTEM === true
  );
}
