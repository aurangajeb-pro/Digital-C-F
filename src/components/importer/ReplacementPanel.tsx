import { useState } from 'react';
import { tr } from '../../data/catalog';
import { checkEvidence, evaluateCheck, replacementFixtures, replacementIsCurrent, reviewChecks } from '../../data/reviewChecks';
import type { Lang } from '../../types/cleardesk';
import { DocumentPreview } from './DocumentPreview';
import type { CollectionDocument, EvidenceRequest, ImporterShipment } from './shipments';

export function ReplacementPanel({ lang, shipment, check, request, document, save, startOpen }: {
  lang: Lang;
  shipment: ImporterShipment;
  check: typeof reviewChecks[number];
  request: EvidenceRequest;
  document: CollectionDocument;
  save: (shipment: ImporterShipment) => void;
  startOpen?: boolean;
}) {
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const index = lang === 'bn' ? 1 : 0;
  const candidates = replacementFixtures(document.id);
  const current = evaluateCheck(shipment, check);
  const preferred = candidates.find((fixture) => {
    const candidate = { ...shipment, attachments: { ...shipment.attachments, [document.id]: { kind: 'sample' as const, fixture } } };
    return evaluateCheck(candidate, check)?.passes;
  });
  const [fixture, setFixture] = useState(preferred ?? candidates[0] ?? '');
  const [showPreview, setShowPreview] = useState(Boolean(startOpen));
  const resubmitted = replacementIsCurrent(shipment, request);
  const caseFields = reviewChecks.filter((item) => item.sources.some(([id]) => id === document.id));

  function resubmit() {
    if (!candidates.includes(fixture) || request.resolved || (resubmitted && current?.passes)) return;
    const version = crypto.randomUUID();
    save({
      ...shipment,
      attachments: { ...shipment.attachments, [document.id]: { kind: 'sample', fixture, version } },
      agency: { ...shipment.agency, evidenceRequests: {
        ...shipment.agency?.evidenceRequests,
        [check.id]: { ...request, replacementVersion: version },
      } },
    });
    setShowPreview(false);
  }

  if (request.resolved) return <p className="mt-3 font-medium text-[#0e6027]">{t('Replacement accepted', 'বদলি নথি গ্রহণ করা হয়েছে')}</p>;

  return <section className="mt-3 rounded-md border border-[#0f62fe]/25 bg-[#ffffff] p-4">
    {resubmitted && <p role="status" className="font-medium text-[#0f62fe]">{t('Replacement submitted for C&F re-review', 'সিএন্ডএফের পুনঃপর্যালোচনার জন্য বদলি নথি জমা হয়েছে')}</p>}
    {(!resubmitted || !current?.passes) && <>
      <button type="button" className="cd-btn cd-btn-secondary mt-2" onClick={() => setShowPreview(!showPreview)} aria-expanded={showPreview}>
        {showPreview ? t('Close replacement preview', 'বদলি নথির প্রিভিউ বন্ধ করুন') : t('Choose replacement', 'বদলি নথি বেছে নিন')}
      </button>
      {showPreview && fixture && <>
        {candidates.length > 1 && <label className="mt-3 grid max-w-md gap-1">
          {t('Prepared replacement', 'প্রস্তুত বদলি নথি')}
          <select className="cd-input w-full" value={fixture} onChange={(event) => setFixture(event.target.value)}>
            {candidates.map((name) => {
              const values = caseFields.flatMap((item) => checkEvidence(item, { [document.id]: name }))
                .map((entry) => `${entry.label[index]}: ${entry.value}`);
              return <option key={name} value={name}>{values.join(' · ') || name}</option>;
            })}
          </select>
        </label>}
        <div className="mt-3 max-w-2xl overflow-hidden rounded-md border border-[#0f62fe]/25">
          <DocumentPreview key={fixture} lang={lang} item={document} attachment={{ kind: 'sample', fixture }} />
        </div>
        <button type="button" className="cd-btn cd-btn-primary mt-3" onClick={resubmit}>{t('Submit replacement', 'বদলি নথি জমা দিন')}</button>
      </>}
    </>}
  </section>;
}
