import { env, requireEnv } from "@/server/env";
import { ingestWebhook } from "@/server/whatsapp/ingest";
import { verifyMetaSignature, type MetaWebhook } from "@/server/whatsapp/client";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = requireEnv("WHATSAPP_VERIFY_TOKEN").WHATSAPP_VERIFY_TOKEN;
  if (mode === "subscribe" && token === expected && challenge) return new Response(challenge, { status: 200 });
  return Response.json({ error: "Webhook verification failed" }, { status: 403 });
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  if (!env.META_APP_SECRET) return Response.json({ error: "Webhook signature verification is not configured" }, { status: 503 });
  if (!verifyMetaSignature(rawBody, request.headers.get("x-hub-signature-256"))) return Response.json({ error: "Invalid webhook signature" }, { status: 401 });
  let payload: MetaWebhook;
  try { payload = JSON.parse(rawBody) as MetaWebhook; } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (payload.object !== "whatsapp_business_account") return Response.json({ error: "Unsupported webhook object" }, { status: 400 });
  try { await ingestWebhook(payload); } catch (error) {
    console.error(JSON.stringify({ event: "whatsapp.webhook.failed", error: error instanceof Error ? error.message : "unknown" }));
    return Response.json({ error: "Webhook processing unavailable" }, { status: 503 });
  }
  return Response.json({ received: true });
}
