import { desc, eq } from "drizzle-orm";
import { demoConversations } from "@/lib/demo-data";
import { getSession } from "@/server/auth";
import { getDb, isDatabaseConfigured } from "@/server/db";
import { conversations, messages } from "@/server/db/schema";

export const runtime = "nodejs";

export async function GET() {
  if (!isDatabaseConfigured()) return Response.json({ conversations: demoConversations, source: "demo", notice: "Connect PostgreSQL and sign in to load live conversations." });
  const session = await getSession();
  if (!session) return Response.json({ error: "Authentication required" }, { status: 401 });
  const db = getDb();
  const rows = await db.select().from(conversations).where(eq(conversations.businessId, session.businessId)).orderBy(desc(conversations.lastMessageAt)).limit(100);
  const result = await Promise.all(rows.map(async (row) => {
    const [latest] = await db.select({ body: messages.body }).from(messages).where(eq(messages.conversationId, row.id)).orderBy(desc(messages.createdAt)).limit(1);
    const name = row.contactName ?? row.contactPhone;
    return { id: row.id, name, initials: name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(), phone: row.contactPhone, preview: latest?.body ?? "No messages yet", time: row.lastMessageAt?.toISOString() ?? "", unread: 0, status: row.status === "resolved" ? "Resolved" : "Open", owner: row.assignedAgentId ? "AI agent" : "Unassigned", intent: "Not classified", value: "—", tags: [], agent: row.assignedAgentId ? "Assigned agent" : "No agent" };
  }));
  return Response.json({ conversations: result, source: "database" });
}
