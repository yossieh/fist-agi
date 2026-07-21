import { boolean, index, integer, jsonb, pgEnum, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

export const role = pgEnum("role", ["owner", "admin", "manager", "agent", "viewer"]);
export const conversationStatus = pgEnum("conversation_status", ["open", "pending", "resolved", "closed"]);
export const messageDirection = pgEnum("message_direction", ["inbound", "outbound"]);
export const messageStatus = pgEnum("message_status", ["queued", "sent", "delivered", "read", "failed", "received"]);
export const runStatus = pgEnum("run_status", ["queued", "running", "waiting", "completed", "failed", "cancelled"]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
};

export const businesses = pgTable("businesses", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  timezone: text("timezone").default("UTC").notNull(),
  metadata: jsonb("metadata").default({}).notNull(),
  ...timestamps,
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  externalAuthId: text("external_auth_id").unique(),
  disabled: boolean("disabled").default(false).notNull(),
  ...timestamps,
});

export const businessUsers = pgTable("business_users", {
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }).notNull(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  role: role("role").default("agent").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [primaryKey({ columns: [table.businessId, table.userId] })]);

export const whatsappConnections = pgTable("whatsapp_connections", {
  id: uuid("id").defaultRandom().primaryKey(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }).notNull(),
  wabaId: text("waba_id").notNull(),
  phoneNumberId: text("phone_number_id").notNull(),
  displayPhoneNumber: text("display_phone_number"),
  tokenSecretRef: text("token_secret_ref").notNull(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  metadata: jsonb("metadata").default({}).notNull(),
  ...timestamps,
}, (table) => [uniqueIndex("whatsapp_phone_number_unique").on(table.phoneNumberId), index("whatsapp_business_idx").on(table.businessId)]);

export const agents = pgTable("agents", {
  id: uuid("id").defaultRandom().primaryKey(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  slug: text("slug").notNull(),
  provider: text("provider").notNull(),
  model: text("model"),
  instructions: text("instructions").notNull(),
  config: jsonb("config").default({}).notNull(),
  active: boolean("active").default(false).notNull(),
  ...timestamps,
}, (table) => [uniqueIndex("agents_business_slug_unique").on(table.businessId, table.slug)]);

export const conversations = pgTable("conversations", {
  id: uuid("id").defaultRandom().primaryKey(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }).notNull(),
  whatsappConnectionId: uuid("whatsapp_connection_id").references(() => whatsappConnections.id),
  externalContactId: text("external_contact_id").notNull(),
  contactName: text("contact_name"),
  contactPhone: text("contact_phone").notNull(),
  status: conversationStatus("status").default("open").notNull(),
  assignedUserId: uuid("assigned_user_id").references(() => users.id),
  assignedAgentId: uuid("assigned_agent_id").references(() => agents.id),
  lastMessageAt: timestamp("last_message_at", { withTimezone: true }),
  metadata: jsonb("metadata").default({}).notNull(),
  ...timestamps,
}, (table) => [uniqueIndex("conversation_contact_unique").on(table.businessId, table.whatsappConnectionId, table.externalContactId), index("conversation_inbox_idx").on(table.businessId, table.status, table.lastMessageAt)]);

export const messages = pgTable("messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }).notNull(),
  conversationId: uuid("conversation_id").references(() => conversations.id, { onDelete: "cascade" }).notNull(),
  externalId: text("external_id"),
  idempotencyKey: text("idempotency_key").notNull(),
  direction: messageDirection("direction").notNull(),
  type: text("type").default("text").notNull(),
  body: text("body"),
  status: messageStatus("status").notNull(),
  error: jsonb("error"),
  rawPayload: jsonb("raw_payload"),
  sentAt: timestamp("sent_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [uniqueIndex("messages_idempotency_unique").on(table.businessId, table.idempotencyKey), uniqueIndex("messages_external_unique").on(table.externalId), index("messages_conversation_idx").on(table.conversationId, table.createdAt)]);

export const workflows = pgTable("workflows", {
  id: uuid("id").defaultRandom().primaryKey(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }).notNull(),
  name: text("name").notNull(),
  version: integer("version").default(1).notNull(),
  definition: jsonb("definition").notNull(),
  active: boolean("active").default(false).notNull(),
  ...timestamps,
}, (table) => [index("workflows_business_idx").on(table.businessId)]);

export const workflowRuns = pgTable("workflow_runs", {
  id: uuid("id").defaultRandom().primaryKey(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }).notNull(),
  workflowId: uuid("workflow_id").references(() => workflows.id).notNull(),
  conversationId: uuid("conversation_id").references(() => conversations.id),
  status: runStatus("status").default("queued").notNull(),
  attempt: integer("attempt").default(0).notNull(),
  input: jsonb("input").default({}).notNull(),
  output: jsonb("output"),
  error: jsonb("error"),
  nextRunAt: timestamp("next_run_at", { withTimezone: true }),
  startedAt: timestamp("started_at", { withTimezone: true }),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  ...timestamps,
}, (table) => [index("workflow_runs_due_idx").on(table.status, table.nextRunAt)]);

export const auditEvents = pgTable("audit_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  businessId: uuid("business_id").references(() => businesses.id, { onDelete: "cascade" }).notNull(),
  actorUserId: uuid("actor_user_id").references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  requestId: text("request_id"),
  ipHash: text("ip_hash"),
  metadata: jsonb("metadata").default({}).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [index("audit_business_created_idx").on(table.businessId, table.createdAt)]);
