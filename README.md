# Digital-C-F

Digital-C-F is a bilingual Round 1 frontend prototype for import document preparation and C&F agency review.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run lint` for the TypeScript check and `npm run build` to build the static site.

## Round 1 walkthrough

Choose Bangla or English, select a workspace, then fill the demo credentials and submit the sign-in form.

| Workspace | Email | Password |
| --- | --- | --- |
| Import and Export | importer@demo.test | Importer123 |
| C&F Agency | cnf@demo.test | Agent123 |

1. Sign in to **Import and Export** and select **New shipment**.
2. Select **Meghna Trading Ltd.** as the importing company. Select **Chattogram Port**, **Packaged food**, **Chocolate**, and **Malaysia**. Use the letter of credit payment method.
3. Open **Upload** on a document and select the displayed sample. Record the manifest reference separately.
4. Attach at least one document and select **Submit dossier**. Review any missing items before confirming. The submitted dossier is available in the shipment history.

The dropdowns show the catalogue, with only the choices for the prepared shipment enabled. **Choose my own file** and **I do not have it** are visible and disabled in the document previews. Agency review starts in Batch 3.

Language preference and shipments are stored in the browser. The demo login lasts for the current tab session. Use **Log out** to change roles.

### Document sources

The walkthrough uses edited pages from the agent packet for the invoice, packing list, certificate of origin, letter of credit, food fitness certificate, radioactivity certificate, proforma invoice, and insurance cover note. The proforma invoice and insurance cover note appear under **Supporting documents** and are excluded from required document progress. The edited pages retain the form structure and use fictional Digital-C-F shipment details. The app excludes the original packet, customer details and endorsements. The remaining documents are fictional filled layouts. Where a public format reference is available, the preview links to it. The checklist reflects the example scenario and makes no claim about current legal requirements.

Keep general prototype and demo-access explanations in the README across subsequent batches. In the interface, use short labels and status text that help users complete the current task.

The prototype uses React, React Router, TypeScript, Vite, Tailwind CSS, Motion, Lucide, DM Sans and Noto Sans Bengali. Codex assisted with implementation and verification. The supplied Google AI Studio design provided the visual reference.
