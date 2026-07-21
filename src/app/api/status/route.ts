import { env } from "@/server/env";

export async function GET() {
  return Response.json({ database: Boolean(env.DATABASE_URL), whatsapp: Boolean(env.META_APP_SECRET && env.WHATSAPP_ACCESS_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID && env.WHATSAPP_VERIFY_TOKEN), queue: env.QUEUE_PROVIDER !== "inline" || env.NODE_ENV !== "production", agent: env.AGENT_PROVIDER !== "disabled" });
}
