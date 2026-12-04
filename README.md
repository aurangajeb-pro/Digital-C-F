# Digital-C-F

Digital-C-F is a bilingual Round 1 frontend prototype for import document preparation and C&F agency review.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run lint` for the TypeScript check and `npm run build` to build the static site.

The browser walkthrough checks run against the production build. Use Microsoft Edge and Playwright, then run `npm run test:browser`. Set `CLEARDESK_PLAYWRIGHT` to the package directory if Playwright is provided by your environment. Set `CLEARDESK_URL` to run the same checks against an existing build or a packaged HTML file.

## Round 1 walkthrough

The prototype opens on language selection. After choosing Bangla or English, select the workspace you want to sign in to and submit its sign-in form. Successful sign-in opens the corresponding importer or C&F interface.

| Workspace | Email | Password |
| --- | --- | --- |
| Import and Export | importer@demo.test | Importer123 |
| C&F Agency | cnf@demo.test | Agent123 |

1. Sign in to **Import and Export** and select **New shipment**.
2. Select **Meghna Trading Ltd.** as the importing company. Select **Chattogram Port**, **Packaged food**, **Chocolate**, and **Malaysia**. Use the letter of credit payment method.
3. Open **Upload** on a document and select the displayed sample. Record the manifest reference separately.
4. Attach at least one document and select **Submit dossier**. Review any missing items before confirming. The submitted dossier is available in the shipment history.
5. Log out, sign in to **C&F Agency**, and select **Review** on the received dossier. Preview an attachment or open the dossier’s importer workspace to collect on behalf of the importer.
6. To ask the importer for a missing document, select **Request document**, enter instructions, and send the request. Sign back in as the importer and open the submitted dossier to see the request and attach the document.
7. In C&F, select **Run verification**. Attach the invoice and packing list for the quantity comparison, the bill of lading for gross weight, and the BIN certificate for importer identity. The food fitness and radioactivity certificates have separate demo compliance checks.
8. Open **Review** on a completed check to see the original document pages and highlighted fields. An officer can confirm a passing check or request a replacement with written instructions. Importers can see the request and its original evidence in the submitted dossier.
9. As the importer, open the request, preview a prepared replacement and select **Submit replacement**. As C&F, run verification again, inspect the replacement and accept it if the check passes. A quantity-only replacement leaves the weight discrepancy open.
10. Open **Declaration preview** to inspect available fields, their source documents and conflicts. **Internal report** offers a printable checklist of attachments, officer decisions, pending actions and deadlines. **Guide** opens the walkthrough from the navigation bar.

The dropdowns show the catalogue, with only the choices for the prepared shipment enabled. **Choose my own file** and **I do not have it** are visible and disabled in the document previews.

The agency dashboard displays editable internal target dates. The walkthrough uses two days from submission for outstanding documents and three for BSTI. Importers see reminders within three days of the target and after it passes. The demo agency is assigned dossiers submitted from the importer workspace in the same browser. Its officers can make either prepared supporting document required for a specific dossier. A missing-document request is fulfilled when that document is collected.

Verification reads predefined fields from the bundled document fixtures. Compliance applies the criteria of the chocolate walkthrough. Confirmation is tied to the compared document versions. Replacement requests retain the original evidence after resubmission and officer acceptance.

Language preference and shipments are stored in the browser. The demo login lasts for the current tab session. The back arrow on the C&F dashboard returns to C&F sign-in. Use **Log out** to return to workspace selection and change roles.

### Document sources

The walkthrough uses edited pages from the agent packet for the invoice, packing list, certificate of origin, letter of credit, food fitness certificate, radioactivity certificate, proforma invoice, and insurance cover note. The proforma invoice and insurance cover note appear under **Supporting documents** by default and count toward required document progress only when the officer marks them required. The edited pages retain the form structure and use fictional Digital-C-F shipment details. The app excludes the original packet, customer details and endorsements. The remaining documents are fictional filled layouts. Where a public format reference is available, the preview links to it. The checklist reflects the example scenario and makes no claim about current legal requirements.

Keep general prototype and demo-access explanations in the README across subsequent batches. In the interface, use short labels and status text that help users complete the current task.

The prototype uses React, React Router, TypeScript, Vite, Tailwind CSS, Motion, Lucide, DM Sans and Noto Sans Bengali. Codex assisted with implementation and verification. The supplied Google AI Studio design provided the visual reference.
