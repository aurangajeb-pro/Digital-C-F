# Digital C&F

**Conflicting import documents mean repeat checks and late surprises. Digital C&F brings document collection, checking and corrections into one shipment file before customs filing.**

Built by **Team Astralis** for **Aethermind 2026, Round 1** (category: Industry and Enterprise Automation).

[**Live demo**](https://digital-c-f.vercel.app/) · [**Round 1 pitch deck**](https://drive.google.com/file/d/1JI47pfQiHMJH6kXSw5SShA7UtZ40DvAz/view)

Digital C&F is a bilingual (বাংলা / English) workspace for import document preparation and C&F pre-clearance review. The importer submits a shipment dossier. The C&F agency runs verification, sees conflicting fields side by side, requests fixes, and tracks every decision until the issue is resolved. Official filing stays in ASYCUDA, and human review remains mandatory.

![Verification review](docs/review.png)

```mermaid
flowchart LR
    A[Importer submits dossier] --> B[C&F runs verification]
    B --> C{Conflict found?}
    C -- Yes --> D[Officer requests fix]
    D --> E[Importer resubmits]
    E --> B
    C -- No --> F[Officer reviews and accepts the passing check]
```

## The problem

C&F (clearing and forwarding) agencies prepare import paperwork on behalf of importers. When documents conflict, for example a quantity that differs between the invoice and the packing list, the agency repeats checks before the Bill of Entry can be filed in ASYCUDA. Delays can add storage costs and put perishable goods at risk, and repeated errors can cost agencies their clients' trust.

- **Chattogram clearance:** The pitch deck cites an average of **13.2 days** for containerized imports, including **7.4 days (about 56%)** from manifest to Bill of Entry. That interval covers more than document preparation. Source: NBR Time Release Study 2026, as cited on slide 1.
- **Real-world interviews with C&F agencies:** interviewees reported at least 2–3 days for manual document preparation and cited delays of 30–45 days in serious cases. These figures describe reported experiences.
- **Staffing:** the agencies reported 2–3 employees involved per shipment.

### Why it matters: Bangladesh's trade at a glance

![Bangladesh merchandise trade, FY2024-25 vs FY2025-26](docs/trade-overview.svg)

The pitch deck reports approximately **US$115 billion** in FY2025–26 merchandise trade on a balance of payments basis, including **US$71.14 billion in imports** and **US$43.86 billion in exports**. Source: Bangladesh Bank, October 2026, p. 29, as cited on slide 1.

## Our research and business model

Real-world interviews with C&F agencies informed the workflow and indicated willingness to pay. The team starts with Chattogram sea imports. Interviewees estimated roughly **11,000 C&F agencies** nationwide. The pitch deck separately cites about **10,000 registered agents in 2023**. Those figures use different units and should be read separately.

**Proposed subscription:** BDT 10,000 per agency per year, including 50 shipments per month, plus BDT 25 per additional shipment.

| Market estimate | Assumption | Annual value |
| --- | --- | --- |
| Nationwide opportunity | 11,000 × BDT 10,000 | BDT 11 crore |
| Initial target segment | 900 × BDT 10,000 | BDT 90 lakh |
| 24-month target | 40 subscribers × BDT 10,000 | BDT 4 lakh ARR |

These are planning estimates. The proposed rollout starts with trials through existing agency contacts, then referrals and Chattogram association demos before expanding to other customs stations.

## Our approach and pilot targets

Digital C&F checks the documents in a dossier against each other **before** customs filing. Officers review every flagged issue, and official filing stays in ASYCUDA.

**Prototype status:** the frontend demonstrates the workflow with simulated verification on predefined fixture data. Document extraction, rules and retrieval are proposed for the build phase.

We have no measured savings yet. A Chattogram pilot would test these proposed targets:

| Metric | Proposed pilot target (not yet achieved) |
| --- | --- |
| Manual verification time | 50% less |
| Correction cycles | 40% fewer |
| Documentation errors reaching filing | 50% fewer |
| Shipments per employee | 30% more |

Dossiers would be matched by commodity and complexity. The pilot would compare review minutes and correction cycles per dossier, errors per 100 filings, and shipments per employee per month.

## UN Sustainable Development Goal

**SDG 8 (Decent Work and Economic Growth), Target 8.2:** higher economic productivity through technological upgrading and innovation. Digital C&F aims to raise the productivity of C&F agencies and import SMEs by reducing repeat checks and documentation errors. The pilot metrics above are product-level proxies. They are not the UN's national indicator 8.2.1, and we make no claim of GDP impact.

## Try it

Open the [live demo](https://digital-c-f.vercel.app/). On your first visit, read the guide in Bangla or English and select **Continue to app**, then choose the app language and sign in. Use the same browser and tab when switching roles so the agency can see the importer’s dossier.

| Workspace | Email | Password |
| --- | --- | --- |
| Import and Export | importer@demo.test | Importer123 |
| C&F Agency | cnf@demo.test | Agent123 |

## Walkthrough

| Step | Role | What to do | What you will see |
| :-: | --- | --- | --- |
| **1** | Importer | Sign in to **Import and Export**, select **New shipment**. | The shipment form. |
| **2** | Importer | Select **Meghna Trading Ltd.**, **Chattogram Port**, **Packaged food**, **Chocolate**, **Malaysia**, and the letter of credit payment method. | Only the prepared choices are enabled. |
| **3** | Importer | Attach **Commercial Invoice**, **Packing List** and **Fitness for Human Consumption Certificate**, then select **Submit dossier**. | The dossier is sent. These samples contain a quantity mismatch and a missing batch attestation. |
| **4** | C&F | Log out, sign in to **C&F Agency**, open the received dossier, select **Run verification**, then **Review** on a finding. | Conflicting fields highlighted side by side. |
| **5** | C&F | Open **Officer review** on the quantity finding, select the packing list, add a note, select **Request from importer**. | A request is recorded. **Request from exporter** records an in-app request for the importer to forward. |
| **6** | Importer | Sign in again, open **Notifications**, open the request and submit the quantity-only replacement. | The request shows the highlighted **C&F agent’s note**. Deadline warnings also appear here. |
| **7** | C&F | Run verification again, review the replacement and select **Accept**, then open **Internal report**. | The quantity issue is **Resolved** with original and corrected values and the officer note. The food fitness finding stays open. |
| **8** | C&F | Open **Declaration preview** and **Internal report**. | Shipment fields, source documents, conflicts, and a printable report. **Guide** in the header reopens this walkthrough. |

<details>
<summary><b>Demo behavior and limitations</b></summary>

- The dropdowns show the full catalogue, with only the prepared shipment's choices enabled. **Choose my own file** and **I do not have it** are visible but disabled in the document previews.
- The agency dashboard shows editable internal target dates. The walkthrough uses two days from submission for outstanding documents and three for BSTI. Importers see reminders within three days of the target and after it passes.
- The demo agency is assigned dossiers submitted from the importer workspace in the same browser. Officers can mark either supporting document (proforma invoice, insurance cover note) as required for a dossier. A missing-document request is fulfilled when that document is collected.
- Verification reads predefined fields from bundled document fixtures. Compliance applies the criteria of the chocolate walkthrough. Confirmation is tied to the compared document versions, and replacement requests keep the original evidence after resubmission and acceptance.
- Language preference and shipments are stored in the browser. The demo login lasts for the current tab session. The back arrow on the C&F dashboard returns to C&F sign-in. Use **Log out** to return to workspace selection and change roles.

</details>

## Run locally

Requires Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

| Command | Purpose |
| --- | --- |
| `npm run lint` | TypeScript check |
| `npm run build` | Build the static site |
| `npm run test:browser` | Playwright tests (needs Microsoft Edge and a prior build) |

Set `CLEARDESK_URL` to test an existing build or local HTML preview. Set `CLEARDESK_TEST_OUTPUT` to change the screenshot directory (default: `test-results/`).

## Tech stack

**Current prototype:** React, React Router, TypeScript, Vite, Tailwind CSS, Motion, Lucide, IBM Plex and Noto Sans Bengali. The interface follows the [IBM Carbon Design System](https://carbondesignsystem.com/). Deployed on Vercel.

**Planned build:** FastAPI and Python for the workflow API, Supabase Auth, PostgreSQL and Supabase Storage, PaddleOCR-VL 1.5 for Bangla and English OCR, and Qwen3-VL with Pydantic for structured extraction. Deterministic Python checks compare fields, while hybrid retrieval with pgvector supports compliance review. The planned first scope is Chattogram sea imports of chocolate and centrifugal pumps. The current demo simulates the chocolate workflow.

## AI, API and library disclosure

| Tool | Used for |
| --- | --- |
| **Google Stitch** | UI design and prototyping |
| **Claude** (Anthropic) | Documentation, README and project writing |
| **OpenAI Codex** | Implementation and verification, video animation code, thumbnail work, prototype capture scripts, cursor alignment, and video QA |
| **OpenAI Whisper** | Transcribed human-recorded narration and identified timing cues locally through `whisper.cpp` |

- **Runtime APIs:** verification uses bundled fixture data. The prototype calls no external AI or third-party API.
- **Libraries:** the open-source libraries listed in the tech stack above.

## Document sources

The walkthrough uses edited pages from the agent packet for the invoice, packing list, certificate of origin, letter of credit, food fitness certificate, radioactivity certificate, proforma invoice, and insurance cover note. The proforma invoice and insurance cover note appear under **Supporting documents** by default and count toward required document progress only when the officer marks them required. The edited pages keep the form structure and use fictional Digital C&F shipment details. The app excludes the original packet, customer details and endorsements. The remaining documents are fictional filled layouts, and where a public format reference exists, the preview links to it. The checklist reflects the example scenario and makes no claim about current legal requirements.
