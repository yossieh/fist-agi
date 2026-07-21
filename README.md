# Fist AGI

Fist AGI is a WhatsApp-first business AI platform concept. It gives customer-facing teams one shared inbox where human teammates and specialized AI agents can qualify leads, answer support questions, coordinate bookings, follow up, and handle operational requests—with visible ownership and deliberate handoffs.

This repository is a polished, front-end demo MVP. All contacts, messages, metrics, connection states, and actions use deterministic local mock data. It does not send messages, store credentials, or connect to Meta.

## Product direction

The product is designed around a simple operating model:

1. Customer conversations arrive through the official WhatsApp Business Platform.
2. A shared inbox maintains context, status, assignment, and a complete audit trail.
3. Role-specific AI agents act from approved knowledge and policy, not open-ended autonomy.
4. Workflows coordinate triggers, AI steps, team actions, waits, and approved outbound templates.
5. Humans can take over at any point; confidence, policy, and intent rules can require it.
6. Analytics connect automation to service, booking, and revenue outcomes.

## Demo surfaces

- `/app` — operations overview with WhatsApp volume, AI resolution, response time, lead outcomes, and live activity
- `/app/inbox` — shared inbox with filtering, conversation history, ownership, customer context, agent handoff, status controls, and reply composer
- `/app/agents` — active agents plus Sales, Support, Booking, Follow-up, and Ops templates
- `/app/agents/[slug]` — configurable agent identity, tone, knowledge, guardrails, handoff rules, and test preview
- `/app/automations` — workflow canvas, WhatsApp triggers/actions, reusable blocks, workflow list, and status controls
- `/app/analytics` — performance, source, trend, activity, and agent reporting
- `/app/settings` — integrations and production-readiness surface for the official WhatsApp Business Platform

## Architecture

The current MVP is intentionally front-end only:

- Next.js 16 App Router and React 19
- TypeScript, Tailwind CSS 4, and Lucide icons
- Server-rendered route shells with client components for interactive demo state
- Shared local template definitions in `src/lib/agents.ts`
- CSS/SVG-native charts and no heavy UI or visualization dependency
- No database, auth, background jobs, secrets, webhooks, or external messaging calls

A production system should split responsibilities into:

- **Web app:** authenticated workspace, inbox, agent/workflow configuration, and admin UI
- **Application API:** tenant-aware conversations, contacts, assignments, RBAC, agent policies, and audit events
- **WhatsApp adapter:** server-only Meta Graph API client, webhook verification, payload normalization, template operations, and delivery status updates
- **Event layer:** durable queue/stream for inbound messages, message statuses, workflow timers, retries, and agent jobs
- **AI runtime:** retrieval from approved knowledge, structured tool execution, confidence/policy evaluation, and handoff decisions
- **Data layer:** relational system of record plus object storage, vector search where justified, encryption, retention controls, and analytics warehouse

## Official WhatsApp Business Platform boundary

Production messaging must use Meta's official WhatsApp Business Platform (Cloud API or an approved Business Solution Provider). The demo's “connected” account, phone number, webhook, quality rating, message statuses, and template state are illustrative only.

The production boundary should include:

- Meta Business Portfolio and WhatsApp Business Account onboarding, preferably with Embedded Signup for multi-tenant SaaS
- A registered business phone number and the appropriate system-user/access-token strategy
- Server-side Graph API calls; access tokens and app secrets must never enter client bundles
- HTTPS webhook verification and subscriptions for inbound messages, delivery/read/failure statuses, template changes, and account events
- Signature verification, idempotency keys, event deduplication, ordered conversation processing, retry/backoff, and dead-letter handling
- Enforcement of WhatsApp's customer-service window; business-initiated messages outside it require approved message templates
- Consent/opt-in evidence, opt-out suppression, contact policy, data retention/deletion, and region/privacy requirements
- Template authoring, localization, submission/review state, quality monitoring, throughput/rate-limit handling, and spend controls
- Media upload/download scanning and durable storage if attachments are supported

Do not treat a browser SDK, a QR-code session scraper, or WhatsApp Web automation as a production messaging integration.

## Production dependencies

Before this demo can send real messages, it needs at minimum:

- Meta app configuration, WABA/phone-number assets, production access tokens, webhook secret, and approved templates
- Authentication, organizations, roles, agent availability, and tenant isolation
- Persistent contacts, conversations, messages, assignments, consent, templates, workflow definitions/runs, and immutable audit logs
- A durable queue and scheduler for webhook processing, retries, follow-ups, and workflow waits
- Secure secrets management, encryption, rotation, environment separation, and least-privilege service identities
- A provider abstraction if supporting both Meta Cloud API and one or more approved BSPs
- Reliable observability: structured logs, traces, delivery reconciliation, alerts, runbooks, and replay tooling
- AI model/runtime provider, retrieval storage, knowledge ingestion, prompt/version controls, evaluations, moderation, and human-review queues
- CRM, calendar, commerce, helpdesk, or order-system connectors required by enabled agent tools
- Legal/compliance review covering WhatsApp terms, consent, privacy, retention, customer disclosures, and applicable AI regulation

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The workspace begins at `/app`.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Next roadmap

1. Add organizations, authentication, roles, teammate presence, and granular inbox permissions.
2. Implement the official Meta onboarding and webhook boundary with a durable message store and queue.
3. Ship real-time inbox synchronization, assignment collision handling, mentions, internal notes, and SLA queues.
4. Persist agent versions, knowledge sources, tool permissions, evaluations, and auditable handoff decisions.
5. Add a durable workflow engine with timers, retries, approvals, replay, and versioned publishing.
6. Add template lifecycle management, consent evidence, media, localization, quality/rate monitoring, and cost controls.
7. Connect CRM, calendar, commerce, helpdesk, and operational systems behind scoped tool permissions.
8. Add production observability, security review, data lifecycle controls, and disaster-recovery procedures.
