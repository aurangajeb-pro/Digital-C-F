# Digital-C-F

Digital-C-F is a bilingual Round 1 frontend prototype for import document preparation and C&F agency review.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run lint` for the TypeScript check and `npm run build` to build the static site.

## Batch 1 walkthrough

Choose Bangla or English, select a workspace, then fill the demo credentials and submit the sign-in form.

| Workspace | Email | Password |
| --- | --- | --- |
| Import and Export | importer@demo.test | Importer123 |
| C&F Agency | cnf@demo.test | Agent123 |

Successful sign-in opens a workspace confirmation. Shipment preparation and agency review are scheduled for later batches. Language preference is stored in the browser, and simulated access is stored for the current tab session. Use **Log out** to change roles.

Keep general prototype and demo-access explanations in the README across subsequent batches. In the interface, use short labels and status text that help users complete the current task.

The prototype uses React, React Router, TypeScript, Vite, Tailwind CSS, Motion, Lucide, DM Sans and Noto Sans Bengali. Codex assisted with implementation and verification. The supplied Google AI Studio design provided the visual reference.
