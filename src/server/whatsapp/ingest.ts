import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/server/db";
import { conversations, messages, whatsappConnections } from "@/server/db/schema";
import { queue } from "@/server/queue";
import type { MetaWebhook } from "./client";

export async function ingestWebhook(payload: MetaWebhook) {
  if (!isDatabaseConfigured()) throw new Error("DATABASE_URL is required to ingest WhatsApp webhooks");
  const db = getDb();
  for (const entry of payload.entry ?? []) for (const change of entry.changes ?? []) {
    if (change.field !== "messages" || !change.value) continue;
    const phoneNumberId = change.value.metadata?.phone_number_id;
    if (!phoneNumberId) continue;
    const [connection] = await db.select().from(whatsappConnections).where(eq(whatsappConnections.phoneNumberId, phoneNumberId)).limit(1);
    if (!connection) continue;
    for (const incoming of change.value.messages ?? []) {
      const contact = change.value.contacts?.find((item) => item.wa_id === incoming.from);
      const existing = await db.select().from(conversations).where(and(eq(conversations.businessId, connection.businessId), eq(conversations.whatsappConnectionId, connection.id), eq(conversations.externalContactId, incoming.from))).limit(1);
      const [conversation] = existing.length ? existing : await db.insert(conversations).values({ businessId: connection.businessId, whatsappConnectionId: connection.id, externalContactId: incoming.from, contactPhone: incoming.from, contactName: contact?.profile?.name, lastMessageAt: new Date(Number(incoming.timestamp) * 1000) }).returning();
      await db.insert(messages).values({ businessId: connection.businessId, conversationId: conversation.id, externalId: incoming.id, idempotencyKey: incoming.id, direction: "inbound", type: incoming.type, body: incoming.text?.body, status: "received", rawPayload: incoming }).onConflictDoNothing();
      await db.update(conversations).set({ lastMessageAt: new Date(Number(incoming.timestamp) * 1000), updatedAt: new Date() }).where(eq(conversations.id, conversation.id));
      await queue.enqueue({ type: "whatsapp.inbound", payload: { businessId: connection.businessId, conversationId: conversation.id, messageId: incoming.id }, idempotencyKey: incoming.id });
    }
    for (const status of change.value.statuses ?? []) {
      const mapped = ["sent", "delivered", "read", "failed"].includes(status.status) ? status.status as "sent" | "delivered" | "read" | "failed" : undefined;
      if (mapped) await db.update(messages).set({ status: mapped, error: status.errors ?? null }).where(eq(messages.externalId, status.id));
    }
  }
}
