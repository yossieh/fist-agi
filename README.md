# Fist AGI

Fist AGI is a WhatsApp-first business AI platform foundation. The existing UI is preserved, now backed by production-oriented server boundaries for the official Meta WhatsApp Business Cloud API, PostgreSQL persistence, authentication/RBAC, durable work, and provider-neutral agents.

## What is implemented

- Next.js 16 App Router on the Node.js runtime, packaged as a standalone Docker image
- Official Meta Cloud API webhook verification (`GET`), signed event ingestion (`POST`), and outbound text sending
- PostgreSQL/Drizzle schema and versioned SQL migration for businesses, users/memberships, conversations, messages, agents, workflows/runs, audit events, and WhatsApp connections
- Tenant-scoped signed-session/RBAC primitives (`viewer`, `agent`, `manager`, `admin`, `owner`)
- Strict typed environment parsing, with capability-specific required-variable checks that fail closed
- Agent runtime interface with disabled and OpenAI-compatible provider adapters
- Queue interface with local logging and QStash publish/retry adapters; the worker dispatcher intentionally remains disabled until provider request-signature verification and concrete handlers are added
- Inbox data service with an explicit demo fallback; outbound UI messages only appear after a successful server response

This is a production foundation, not a deployed service. It does not include credentials, create Meta assets, provision a database/queue, choose an identity provider, or enable autonomous agents.

## Local development

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Without infrastructure variables the UI remains usable with labeled demo data. Server integration routes return explicit unavailable errors. Never commit `.env.local`.

Quality checks:

```bash
npm run lint
npm run typecheck
npm run build
npm run db:check
```

Apply the committed migration to a dedicated PostgreSQL database only after reviewing it:

```bash
DATABASE_URL='postgresql://…' npm run db:migrate
```

## Environment variables

All variables are server-only; none use `NEXT_PUBLIC_`.

| Variable | Required | Purpose |
|---|---|---|
| `APP_URL` | Production; QStash | Public HTTPS origin, no trailing path |
| `DATABASE_URL` | Production/data routes | PostgreSQL connection URL with TLS in production |
| `AUTH_SECRET` | Production/authenticated APIs | Random secret of at least 32 characters used for HS256 session signing |
| `META_APP_SECRET` | Webhook POST | Meta App Secret used to verify `X-Hub-Signature-256`; at least 32 characters |
| `WHATSAPP_VERIFY_TOKEN` | Webhook GET | Private random value, at least 16 characters, entered identically in Meta |
| `WHATSAPP_ACCESS_TOKEN` | Sending | Server-held Meta system-user access token; rotate via a secret manager |
| `WHATSAPP_PHONE_NUMBER_ID` | Sending | Numeric Cloud API phone-number ID (not the displayed phone number) |
| `WHATSAPP_API_VERSION` | No | Pinned Graph API version; defaults to `v23.0`. Review before version retirement |
| `QUEUE_PROVIDER` | No | `inline` locally or `qstash`; production rejects inline jobs |
| `QSTASH_URL` / `QSTASH_TOKEN` | QStash | Queue REST base URL and bearer token |
| `AGENT_PROVIDER` | No | `disabled` (default) or `openai-compatible` |
| `AGENT_API_URL` / `AGENT_API_KEY` / `AGENT_MODEL` | Agent enabled | Server-side provider endpoint, credential, and model ID |

`AUTH_SECRET` can be generated locally with `openssl rand -base64 48`. The Meta secrets/tokens must come from the real Meta app; do not invent placeholder production values.

## Meta WhatsApp Cloud API onboarding

Only Meta's official WhatsApp Business Platform Cloud API is supported. Do not connect QR-session tools, WhatsApp Web scrapers, or unofficial automation.

1. Create or use a [Meta Business Portfolio](https://business.facebook.com/) and complete business verification when Meta requires it.
2. In [Meta for Developers](https://developers.facebook.com/apps/), create a Business app and add the WhatsApp product. Follow Meta's official [Cloud API Get Started guide](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started).
3. In WhatsApp API Setup, create/select the WhatsApp Business Account (WABA), add and verify a phone number, and record its numeric **Phone Number ID**. The temporary test token is development-only.
4. For production, create a system user in Business Settings, assign the app and WhatsApp assets with least privilege, and generate a long-lived token with the permissions Meta currently requires (normally `whatsapp_business_messaging` and `whatsapp_business_management`). Store it in a managed secret store as `WHATSAPP_ACCESS_TOKEN`; never in the database or browser. Review Meta's [access-token documentation](https://developers.facebook.com/docs/whatsapp/business-management-api/get-started#access-tokens).
5. Set `META_APP_SECRET` from App Settings → Basic. Generate a separate random `WHATSAPP_VERIFY_TOKEN`. Deploy this app to a public HTTPS origin and set the callback URL to `https://YOUR_DOMAIN/api/whatsapp/webhook`.
6. In WhatsApp → Configuration, configure the callback URL and identical verify token, then subscribe the WABA to the `messages` webhook field. Use Meta's [Cloud API webhook guide](https://developers.facebook.com/docs/whatsapp/cloud-api/guides/set-up-webhooks) and [Graph API webhook reference](https://developers.facebook.com/docs/graph-api/webhooks/getting-started).
7. Insert the tenant's `whatsapp_connections` row with the real WABA ID, phone-number ID, display number, and a **secret-manager reference** in `token_secret_ref`. The current single-connection sender reads `WHATSAPP_ACCESS_TOKEN`; resolving per-tenant secret references is the next multi-tenant hardening step.
8. Add recipient opt-in/consent handling and approved templates before business-initiated messages. Test inbound text, outbound text inside the customer-service window, delivery/read/failure status updates, duplicate webhook delivery, invalid signatures, and token rotation using Meta's test number first.
9. Switch the Meta app to Live only after privacy policy, data deletion, permissions/app review where required, billing, templates, observability, retention, and incident runbooks are ready.

For SaaS onboarding of multiple customer businesses, implement Meta's official [Embedded Signup](https://developers.facebook.com/docs/whatsapp/embedded-signup) rather than asking customers to paste credentials.

## HTTP boundaries

- `GET /api/whatsapp/webhook` — Meta challenge verification
- `POST /api/whatsapp/webhook` — signature verification, idempotent persistence, status reconciliation, and queue publication
- `POST /api/messages/send` — authenticated `agent+` outbound text send, tenant check, persistence, and audit event
- `GET /api/conversations` — authenticated tenant inbox, or labeled demo data when no database is configured
- `GET /api/status` — boolean readiness only; never returns secrets
- `POST /api/jobs` — deliberately returns `501` until queue-provider signature verification and job handlers exist

## Security and architecture notes

The database is the system of record. External message IDs and tenant idempotency keys are unique. Meta POST signatures are verified against the exact raw body using constant-time comparison before parsing. Tokens are never returned to clients, and connection records contain only secret references. Role checks are centralized but an identity-provider callback/login flow still needs to mint the `fist_session` HTTP-only, secure cookie using `createSessionToken`.

The current webhook handler persists before acknowledging. At higher volume, place the verified raw event into a durable, signature-authenticated queue and acknowledge immediately, then preserve per-conversation ordering in workers. Before enabling QStash, implement verification on `/api/jobs`; its current `501` response is intentionally fail-closed.

## Deployment

Build and run the standalone image on any Node-capable container platform with managed PostgreSQL and HTTPS:

```bash
docker build -t fist-agi .
docker run --rm -p 3000:3000 --env-file .env.production fist-agi
```

Run migrations as a separate one-time release job before starting the new app version. Configure health monitoring against `/api/status`, central logs, backups/PITR, secret rotation, and a single public canonical `APP_URL`. Managed platforms such as Cloud Run, Fly.io, Render, or ECS are suitable; Vercel's Node runtime is also compatible, but run migrations outside the web build.
