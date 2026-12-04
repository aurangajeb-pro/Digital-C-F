import { useState } from 'react';
import { Copy, Printer } from 'lucide-react';
import { label, tr } from '../../data/catalog';
import { checkEvidence, declarationReadiness, fixtureEvidence, replacementIsCurrent } from '../../data/reviewChecks';
import type { Lang } from '../../types/cleardesk';
import { dueLabel, outstandingDocuments } from '../importer/dossierTracking';
import { collectionProgress, dossierDocuments, isCollected, type ImporterShipment } from '../importer/shipments';
import { DossierNav } from './ReviewWorkspace';

const declarationFields: [string, string, [string, string][]][] = [
  ['Importer', 'আমদানিকারক', [['invoice', 'Importer'], ['bin', 'Name of registered entity']]],
  ['Importer BIN', 'আমদানিকারকের বিআইএন', [['bin', 'Business identification reference']]],
  ['Exporter', 'রপ্তানিকারক', [['bill-of-lading', 'Shipper']]],
  ['Port of discharge', 'পণ্য খালাসের বন্দর', [['bill-of-lading', 'Port of discharge']]],
  ['Country of origin', 'উৎপত্তির দেশ', [['invoice', 'Country of origin'], ['packing', 'Country of origin']]],
  ['Product description', 'পণ্যের বিবরণ', [['bill-of-lading', 'Description of goods']]],
  ['HS reference', 'এইচএস রেফারেন্স', [['fitness', 'HS reference'], ['radioactivity', 'HS reference']]],
  ['Invoice number and date', 'ইনভয়েস নম্বর ও তারিখ', [['invoice', 'Invoice reference']]],
  ['Invoice value (USD)', 'ইনভয়েস মূল্য (USD)', [['invoice', 'Amount (USD)']]],
  ['Payment reference', 'পরিশোধের রেফারেন্স', [['fitness', 'LC reference'], ['radioactivity', 'LC reference']]],
  ['Quantity and unit', 'পরিমাণ ও একক', [['invoice', 'Quantity'], ['packing', 'Quantity']]],
  ['Packages', 'প্যাকেজের সংখ্যা', [['bill-of-lading', 'Packages'], ['fitness', 'Packages']]],
  ['Net weight', 'নিট ওজন', [['packing', 'Net weight']]],
  ['Gross weight', 'মোট ওজন', [['packing', 'Gross weight'], ['bill-of-lading', 'Gross weight']]],
  ['Transport reference', 'পরিবহনের রেফারেন্স', [['bill-of-lading', 'Bill of lading reference']]],
  ['Freight terms', 'পরিবহন ভাড়ার শর্ত', [['bill-of-lading', 'Freight terms']]],
  ['Insurance reference', 'বিমার রেফারেন্স', [['insurance', 'Insurance reference']]],
  ['Later-stage clearance reference', 'পরবর্তী ধাপের ছাড়পত্রের রেফারেন্স', [['bsti', 'Specimen reference']]],
];

const sadForm = 'https://bangladeshtradeportal.gov.bd/kcfinder/upload/files/Bill_of_Entry_SAD_form.pdf#page=1';

export function DeclarationWorkspace({ lang, shipment, view }: {
  lang: Lang; shipment: ImporterShipment; view: 'declaration' | 'report';
}) {
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const index = lang === 'bn' ? 1 : 0;
  const readiness = declarationReadiness(shipment);
  const docs = dossierDocuments(shipment);
  const progress = collectionProgress(shipment);
  const later = outstandingDocuments(shipment).filter(({ doc }) => doc.stage === 'later');
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const readinessLabel = readiness.ready ? t('Ready for internal declaration', 'অভ্যন্তরীণ ঘোষণার জন্য প্রস্তুত')
    : t('Review incomplete', 'পর্যালোচনা বাকি');
  const rows = declarationFields.map(([en, bn, fields]) => {
    const values = fields.map(([id, name]) => {
      const attachment = shipment.attachments[id];
      return {
        id,
        filename: attachment?.kind === 'sample' ? attachment.fixture ?? id : undefined,
        value: attachment?.kind === 'sample' ? fixtureEvidence(attachment.fixture ?? id, name)?.value : undefined,
        title: label(lang, docs.find((doc) => doc.id === id)?.name ?? id),
      };
    });
    const unique = [...new Set(values.flatMap((entry) => entry.value ? [entry.value] : []))];
    return { title: t(en, bn), values, value: unique.length === 1 && values.every((item) => item.value) ? unique[0] : undefined,
      conflict: unique.length > 1 };
  });
  const manifest = t('Manifest reference', 'ম্যানিফেস্ট রেফারেন্স');
  const freightMode = t('Freight mode', 'পরিবহনের মাধ্যম');
  const sea = t('Sea freight', 'সমুদ্রপথ');
  const collectedBL = shipment.attachments['bill-of-lading']?.kind === 'sample';
  const text = [...rows.filter((row) => row.value).map((row) => `${row.title} — ${row.value}`),
    ...(shipment.manifestReference ? [`${manifest} — ${shipment.manifestReference}`] : []),
    ...(collectedBL && readiness.supported ? [`${freightMode} — ${sea}`] : [])].join('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setCopyFailed(false);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  }

  return <>
    <div className="cd-no-print"><DossierNav lang={lang} shipment={shipment} active={view} /></div>
    <article className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="cd-small cd-mono text-[#0f62fe]">{shipment.id} · {shipment.details.company}</p>
          <h1 className="cd-dense-h1">{view === 'report' ? t('Internal review report', 'অভ্যন্তরীণ পর্যালোচনা প্রতিবেদন') : t('Declaration preview', 'ঘোষণার প্রিভিউ')}</h1>
        </div>
        {view === 'report' ? <button type="button" className="cd-btn cd-btn-secondary cd-no-print" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" />{t('Print report', 'প্রতিবেদন প্রিন্ট করুন')}
        </button> : <button type="button" className="cd-btn cd-btn-secondary" disabled={!readiness.ready || !text} onClick={copy}>
          <Copy size={18} aria-hidden="true" />{t('Copy reviewed fields', 'যাচাই করা তথ্য কপি করুন')}
        </button>}
      </div>
      <section className="cd-surface p-4 sm:p-5">
        <h2 className="text-xl">{readinessLabel}</h2>
        <p className="mt-1">{t('Internal use only. Readiness reflects the chocolate walkthrough and officer decisions recorded here.',
          'শুধু অভ্যন্তরীণ ব্যবহারের জন্য। প্রস্তুতির অবস্থা চকলেট চালানের নমুনা যাচাই ও কর্মকর্তার সিদ্ধান্তের ভিত্তিতে দেখানো হয়েছে।')}</p>
        {!readiness.supported && <p className="mt-2 font-medium">{t('This shipment is outside the supported walkthrough.', 'এই চালানটি সমর্থিত নমুনা কার্যপ্রবাহের বাইরে।')}</p>}
        <p className="mt-2 cd-small">{t('Required documents collected', 'সংগৃহীত প্রয়োজনীয় নথি')} {new Intl.NumberFormat(lang).format(progress.count)} / {new Intl.NumberFormat(lang).format(progress.total)}</p>
        {readiness.missing.length > 0 && <p className="mt-1 cd-small">{t('Missing documents', 'নথি জমা বাকি')} · {readiness.missing.map((item) => label(lang, item.name)).join(', ')}</p>}
      </section>
      {view === 'declaration' && <section className="cd-surface p-4 sm:p-5">
        <h2 className="text-xl">{t('Shipment fields', 'চালানের তথ্য')}</h2>
        <a className="cd-small" href={sadForm} target="_blank" rel="noreferrer">{t('Bangladesh Trade Portal SAD form reference', 'বাংলাদেশ ট্রেড পোর্টালের এসএডি ফরম')}</a>
        {copied && <p role="status" className="mt-2">{t('Available fields copied.', 'পাওয়া তথ্য কপি হয়েছে।')}</p>}
        {copyFailed && <label className="mt-2 grid gap-1">{t('Select the text to copy it manually', 'ম্যানুয়ালি কপি করতে লেখাটি নির্বাচন করুন')}
          <textarea className="cd-input w-full" rows={6} readOnly value={text} onFocus={(event) => event.currentTarget.select()} />
        </label>}
        <dl className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((row) => <div key={row.title} className="min-w-0 rounded-md border border-[#0f62fe]/25 p-3">
            <dt className="font-bold">{row.title}</dt>
            <dd className="break-words">{row.value ?? (row.conflict ? t('Conflicting values', 'তথ্যে অসামঞ্জস্য আছে') : t('Evidence incomplete', 'প্রমাণ অসম্পূর্ণ'))}</dd>
            {row.values.map(({ id, filename, value, title }) => <dd key={id} className="break-words cd-small text-[#525252]">
              {filename ? <a href={new URL(`./documents/${filename}.pdf`, document.baseURI).href} target="_blank" rel="noreferrer">{title}</a> : title}
              {!row.value && value && <> · {value}</>}
            </dd>)}
          </div>)}
          <div className="rounded-md border border-[#0f62fe]/25 p-3"><dt className="font-bold">{manifest}</dt><dd className="break-all">{shipment.manifestReference || t('Evidence incomplete', 'প্রমাণ অসম্পূর্ণ')}</dd><dd className="cd-small">{t('Carrier reference', 'পরিবহনকারীর রেফারেন্স')}</dd></div>
          <div className="rounded-md border border-[#0f62fe]/25 p-3"><dt className="font-bold">{freightMode}</dt><dd>{collectedBL && readiness.supported ? sea : t('Evidence incomplete', 'প্রমাণ অসম্পূর্ণ')}</dd><dd className="cd-small">{t('Bill of lading and shipment route', 'বিল অব লেডিং ও চালানের পথ')}</dd></div>
        </dl>
      </section>}
      {view === 'report' && <section className="cd-surface p-4 sm:p-5">
        <h2 className="text-xl">{t('Required attachments', 'প্রয়োজনীয় সংযুক্তি')}</h2>
        <ul className="mt-3 divide-y divide-[#161616]/15">{docs.filter((doc) => !doc.stage).map((doc) => <li key={doc.id} className="flex flex-wrap justify-between gap-2 py-2 break-inside-avoid">
          <span>{label(lang, doc.name)}</span>
          <strong>{isCollected(shipment, doc) ? t('Collected', 'সংগ্রহ হয়েছে') : t('Missing', 'জমা বাকি')}</strong>
        </li>)}</ul>
      </section>}
      <section className="cd-surface p-4 sm:p-5">
        <h2 className="text-xl">{t('Verification and officer decisions', 'যাচাই ও কর্মকর্তার সিদ্ধান্ত')}</h2>
        <ul className="mt-3 divide-y divide-[#161616]/15">
          {readiness.checks.map(({ check, evaluated, accepted, note }) => {
            const request = shipment.agency?.evidenceRequests?.[check.id];
            const resolved = Boolean(request?.resolved && accepted);
            const pending = request && !request.resolved;
            const resent = pending && replacementIsCurrent(shipment, request);
            const unresolved = (pending && !resent) || Boolean(evaluated && !evaluated.passes);
            const state = resolved ? t('Resolved', 'সমাধান হয়েছে')
              : accepted ? t('Accepted', 'গ্রহণ করা হয়েছে')
              : unresolved ? t('Issue unresolved', 'সমস্যার সমাধান বাকি')
              : resent ? t('Resubmitted · C&F review pending', 'পুনরায় জমা হয়েছে · সিএন্ডএফ পর্যালোচনা বাকি')
              : evaluated ? t('Officer confirmation pending', 'কর্মকর্তার সিদ্ধান্ত বাকি')
              : t('Awaiting verification', 'যাচাই বাকি');
            return <li key={check.id} className="flex flex-wrap items-start justify-between gap-2 py-3 break-inside-avoid">
              <div className="min-w-0">
                <p className="font-medium">{check.title[index]}</p>
                {resolved && request && evaluated && <p className="cd-small mt-1">
                  {t('Original evidence', 'আগের প্রমাণ')} · {checkEvidence(check, request.fixtures).map(({ value }) => value).join(' / ')}
                  {' → '}{t('Accepted replacement', 'গৃহীত বদলি নথি')} · {evaluated.fields.map(({ value }) => value).join(' / ')}
                </p>}
                {note && <p className="cd-small mt-1 break-words">{t('Officer note', 'কর্মকর্তার নোট')} · {note}</p>}
              </div>
              <strong className={`cd-tag ${accepted ? 'cd-tag-success' : unresolved ? 'cd-tag-error' : resent ? 'cd-tag-info' : 'cd-tag-neutral'}`}>{state}</strong>
            </li>;
          })}
        </ul>
      </section>
      <section className="cd-surface p-4 sm:p-5">
        <h2 className="text-xl">{t('Pending actions and later deadlines', 'বাকি কাজ ও পরবর্তী সময়সীমা')}</h2>
        <ul className="mt-3 space-y-2">
          {readiness.requests.map((doc) => <li key={doc.id}>{label(lang, doc.name)} · {t('Requested document', 'অনুরোধ করা নথি')}</li>)}
          {readiness.corrections.map((request, position) => <li key={position} className="break-words">{label(lang, docs.find((doc) => doc.id === request.documentId)?.name ?? request.documentId)} · {request.recipient === 'exporter' ? t('Exporter follow-up', 'রপ্তানিকারকের সঙ্গে যোগাযোগ') : t('Importer request', 'আমদানিকারকের কাছে অনুরোধ')} · {request.note}</li>)}
          {later.map(({ doc, target, days }) => <li key={doc.id}>{label(lang, doc.name)} · <time dateTime={target}>{new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(target))}</time> · {dueLabel(lang, days)}</li>)}
          {!readiness.requests.length && !readiness.corrections.length && !later.length && <li>{t('No pending actions or later deadlines.', 'কোনো কাজ বা পরবর্তী সময়সীমা বাকি নেই।')}</li>}
        </ul>
      </section>
    </article>
  </>;
}
