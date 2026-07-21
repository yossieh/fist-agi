import "server-only";
import { z } from "zod";

const optionalUrl = z.string().url().optional();
const optionalSecret = z.string().min(32).optional();

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: optionalUrl,
  DATABASE_URL: z.string().min(1).optional(),
  AUTH_SECRET: optionalSecret,
  META_APP_SECRET: optionalSecret,
  WHATSAPP_VERIFY_TOKEN: z.string().min(16).optional(),
  WHATSAPP_ACCESS_TOKEN: z.string().min(1).optional(),
  WHATSAPP_PHONE_NUMBER_ID: z.string().regex(/^\d+$/).optional(),
  WHATSAPP_API_VERSION: z.string().regex(/^v\d+\.\d+$/).default("v23.0"),
  QUEUE_PROVIDER: z.enum(["inline", "qstash"]).default("inline"),
  QSTASH_URL: optionalUrl,
  QSTASH_TOKEN: z.string().min(1).optional(),
  AGENT_PROVIDER: z.enum(["disabled", "openai-compatible"]).default("disabled"),
  AGENT_API_URL: optionalUrl,
  AGENT_API_KEY: z.string().min(1).optional(),
  AGENT_MODEL: z.string().min(1).optional(),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  throw new Error(`Invalid environment configuration: ${z.prettifyError(parsed.error)}`);
}

export const env = parsed.data;

export function requireEnv<K extends keyof typeof env>(...keys: K[]) {
  const missing = keys.filter((key) => !env[key]);
  if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  return env as typeof env & Required<Pick<typeof env, K>>;
}

export function assertProductionEnv() {
  if (env.NODE_ENV !== "production") return;
  requireEnv("APP_URL", "DATABASE_URL", "AUTH_SECRET");
  if (env.QUEUE_PROVIDER === "qstash") requireEnv("QSTASH_URL", "QSTASH_TOKEN");
}
