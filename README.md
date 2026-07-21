# Fist AGI

Fist AGI is a polished product concept for an AI operating layer: custom business agents, visual automations, and outcome-focused analytics in one workspace.

## Product vision

Modern teams should be able to turn their best playbooks into reliable AI operators without building internal infrastructure. Fist AGI gives operators a coherent place to define agents, connect business workflows, supervise execution, and understand measurable impact.

## Included in this MVP

- Responsive marketing site with product narrative, preview, social proof, process, and conversion CTAs
- Authenticated-style workspace with persistent navigation and command bar
- Overview dashboard with metrics, automation volume, activity, quick actions, and top agents
- Agent library and interactive agent builder with tools, triggers, test, and save states
- Visual automation canvas, workflow controls, and create-workflow modal
- Analytics with time-range controls, KPI cards, activity trends, source mix, heatmap, and agent performance
- Local, realistic mock data—no backend or authentication required

## Stack

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS 4
- Lucide React icons
- CSS/SVG-native charts with no heavy visualization dependency

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The demo workspace begins at `/app`.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Roadmap

1. Add identity, organizations, roles, and SSO.
2. Persist agents and workflow graphs with version history.
3. Add secure connectors, secrets management, and approval gates.
4. Stream run logs and human-review queues in real time.
5. Add evaluation suites, cost controls, and production observability.

## Demo data

All entities, metrics, charts, and activity shown in the MVP are deterministic local mock data intended to demonstrate the product experience. Buttons and controls provide client-side interactions but do not call external services.
