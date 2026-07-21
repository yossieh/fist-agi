import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env, requireEnv } from "@/server/env";

export function verifyMetaSignature(rawBody: string, signature: string | null) {
  const secret = requireEnv("META_APP_SECRET").META_APP_SECRET;
  if (!signature?.startsWith("sha256=")) return false;
  const expected = `sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`;
  return signature.length === expected.length && timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

export async function sendTextMessage(to: string, body: string) {
  const config = requireEnv("WHATSAPP_ACCESS_TOKEN", "WHATSAPP_PHONE_NUMBER_ID");
  const response = await fetch(`https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${config.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: { authorization: `Bearer ${config.WHATSAPP_ACCESS_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "text", text: { preview_url: false, body } }),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(`Meta Cloud API rejected message (${response.status})`);
  return payload as { messages?: { id: string }[] };
}

export type MetaWebhook = { object?: string; entry?: Array<{ id?: string; changes?: Array<{ field?: string; value?: { metadata?: { phone_number_id?: string }; contacts?: Array<{ wa_id?: string; profile?: { name?: string } }>; messages?: Array<{ id: string; from: string; timestamp: string; type: string; text?: { body?: string } }>; statuses?: Array<{ id: string; status: string; timestamp: string; recipient_id: string; errors?: unknown[] }> } }> }> };
