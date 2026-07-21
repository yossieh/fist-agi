import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { AuthError, requireRole } from "@/server/auth";
import { getDb, isDatabaseConfigured } from "@/server/db";
import { auditEvents, conversations, messages } from "@/server/db/schema";
import { sendTextMessage } from "@/server/whatsapp/client";

export const runtime = "nodejs";
const inputSchema = z.object({ conversationId: z.string().uuid(), body: z.string().trim().min(1).max(4096), idempotencyKey: z.string().min(8).max(128).optional() });

export async function POST(request: Request) {
  try {
    if (!isDatabaseConfigured()) return Response.json({ error: "Messaging is unavailable until the database and Meta connection are configured" }, { status: 503 });
    const session = await requireRole("agent");
    const parsed = inputSchema.safeParse(await request.json());
    if (!parsed.success) return Response.json({ error: "Invalid message", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    const db = getDb();
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, parsed.data.conversationId)).limit(1);
    if (!conversation || conversation.businessId !== session.businessId) return Response.json({ error: "Conversation not found" }, { status: 404 });
    const idempotencyKey = parsed.data.idempotencyKey ?? randomUUID();
    const [record] = await db.insert(messages).values({ businessId: session.businessId, conversationId: conversation.id, idempotencyKey, direction: "outbound", body: parsed.data.body, status: "queued" }).onConflictDoNothing().returning();
    if (!record) return Response.json({ error: "Duplicate request" }, { status: 409 });
    try {
      const result = await sendTextMessage(conversation.contactPhone, parsed.data.body);
      const externalId = result.messages?.[0]?.id;
      await db.update(messages).set({ externalId, status: "sent", sentAt: new Date() }).where(eq(messages.id, record.id));
      await db.insert(auditEvents).values({ businessId: session.businessId, actorUserId: session.userId, action: "message.sent", entityType: "message", entityId: record.id, requestId: request.headers.get("x-request-id") });
      return Response.json({ id: record.id, externalId, status: "sent" }, { status: 201 });
    } catch (error) {
      await db.update(messages).set({ status: "failed", error: { message: error instanceof Error ? error.message : "Unknown error" } }).where(eq(messages.id, record.id));
      throw error;
    }
  } catch (error) {
    if (error instanceof AuthError) return Response.json({ error: error.message }, { status: error.status });
    console.error(JSON.stringify({ event: "whatsapp.send.failed", error: error instanceof Error ? error.message : "unknown" }));
    return Response.json({ error: "Message could not be sent" }, { status: 502 });
  }
}
