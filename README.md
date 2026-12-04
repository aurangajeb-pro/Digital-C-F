# Digital-C-F

Digital-C-F is a bilingual Round 1 frontend prototype for import document preparation and C&F agency review.

## Run locally

Use Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run lint` for the TypeScript check and `npm run build` to build the static site.

With Microsoft Edge installed, run `npm run build` followed by `npm run test:browser`. The tests use the pinned Playwright dependency and write screenshots to the ignored `test-results/` directory. Set `CLEARDESK_URL` to test an existing build or local HTML preview. Set `CLEARDESK_TEST_OUTPUT` to choose a different screenshot directory.

## Round 1 walkthrough

The prototype opens on language selection. After choosing Bangla or English, select the workspace you want to sign in to and submit its sign-in form. Successful sign-in opens the corresponding importer or C&F interface.

| Workspace | Email | Password |
| --- | --- | --- |
| Import and Export | importer@demo.test | Importer123 |
| C&F Agency | cnf@demo.test | Agent123 |

1. Sign in to **Import and Export** and select **New shipment**.
2. Select **Meghna Trading Ltd.** as the importing company. Select **Chattogram Port**, **Packaged food**, **Chocolate**, and **Malaysia**. Use the letter of credit payment method.
3. Attach the prepared **Commercial Invoice**, **Packing List**, and **Fitness for Human Consumption Certificate**, then select **Submit dossier**. These three samples demonstrate the quantity mismatch and the missing batch attestation.
4. Log out, sign in to **C&F Agency**, open the received dossier, and select **Run verification**. Open **Review** on the quantity finding or the food fitness finding to see the highlighted fields side by side.
5. In the quantity finding, open **Officer review**, select the packing list, and enter a review note. Select **Request from importer**. **Request from exporter** records an in-app request for the importer to forward. The same dossier can also receive requests for missing documents from **Received documents**.
6. Sign back in as the importer and select **Notifications**. A request opens the specific document or prepared replacement. Submit the quantity-only replacement. Deadline warnings also appear here and open the relevant upload preview.
7. As C&F, open **Internal report** to see the resubmitted issue awaiting review. Run verification again, review the replacement, and select **Accept**. The report marks the quantity issue **Resolved**, shows the original and corrected values, and retains the officer note. The dashboard lists accepted checks. The food fitness finding stays open until it is resolved separately.
8. Open **Declaration preview** to inspect shipment fields, source documents, and conflicts. **Internal report** can be printed and lists attachments, officer decisions, pending actions, and deadlines. **Guide** opens the walkthrough from the header.

The dropdowns show the catalogue, with only the choices for the prepared shipment enabled. **Choose my own file** and **I do not have it** are visible and disabled in the document previews.

The agency dashboard displays editable internal target dates. The walkthrough uses two days from submission for outstanding documents and three for BSTI. Importers see reminders within three days of the target and after it passes. The demo agency is assigned dossiers submitted from the importer workspace in the same browser. Its officers can make either prepared supporting document required for a specific dossier. A missing-document request is fulfilled when that document is collected.

Verification reads predefined fields from the bundled document fixtures. Compliance applies the criteria of the chocolate walkthrough. Confirmation is tied to the compared document versions. Replacement requests retain the original evidence after resubmission and officer acceptance.

Language preference and shipments are stored in the browser. The demo login lasts for the current tab session. The back arrow on the C&F dashboard returns to C&F sign-in. Use **Log out** to return to workspace selection and change roles.

### Document sources

The walkthrough uses edited pages from the agent packet for the invoice, packing list, certificate of origin, letter of credit, food fitness certificate, radioactivity certificate, proforma invoice, and insurance cover note. The proforma invoice and insurance cover note appear under **Supporting documents** by default and count toward required document progress only when the officer marks them required. The edited pages retain the form structure and use fictional Digital-C-F shipment details. The app excludes the original packet, customer details and endorsements. The remaining documents are fictional filled layouts. Where a public format reference is available, the preview links to it. The checklist reflects the example scenario and makes no claim about current legal requirements.

The frontend uses React, React Router, TypeScript, Vite, Tailwind CSS, Motion, Lucide, IBM Plex and Noto Sans Bengali. The interface follows the approved [IBM Carbon Design System](https://carbondesignsystem.com/) reference. Codex assisted with implementation and verification.
