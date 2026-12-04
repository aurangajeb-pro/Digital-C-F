import { useState } from 'react';
import { ArrowRight, CalendarClock, ClipboardList, FolderOpen, Search } from 'lucide-react';
import { Link, Navigate, Route, Routes, useParams } from 'react-router';
import { label, tr } from '../../data/catalog';
import type { Lang } from '../../types/cleardesk';
import { DocumentPreview } from '../importer/DocumentPreview';
import { DocumentCollection } from '../importer/ImporterWorkspace';
import { dossierStatus, dueLabel, outstandingDocuments, statusLabel } from '../importer/dossierTracking';
import { collectionDocuments, collectionProgress, dossierDocuments, isCollected, isWalkthroughShipment, type ImporterShipment } from '../importer/shipments';
import { declarationReadiness, type CheckGroup } from '../../data/reviewChecks';
import { DossierNav, ReviewWorkspace, RunChecks } from './ReviewWorkspace';
import { DeclarationWorkspace } from './DeclarationWorkspace';

type Save = (shipment: ImporterShipment) => void;

export function AgencyWorkspace({ lang, shipments, save }: { lang: Lang; shipments: ImporterShipment[]; save: Save }) {
  const received = shipments.filter((shipment) => shipment.status === 'submitted');
  return (
    <section className="mx-auto max-w-[1440px] space-y-6 px-5 py-8 sm:px-8">
      <Routes>
        <Route index element={<Dashboard lang={lang} received={received} save={save} />} />
        <Route path="dossiers/:id" element={<AssignedDossier lang={lang} received={received} save={save} />} />
        <Route path="dossiers/:id/collect" element={<AssignedDossier lang={lang} received={received} save={save} collect />} />
        {(['verification', 'compliance'] as const).map((group) => <Route key={group} path={`dossiers/:id/${group}/:checkId?`}
          element={<AssignedDossier lang={lang} received={received} save={save} group={group} />} />)}
        {(['declaration', 'report'] as const).map((view) => <Route key={view} path={`dossiers/:id/${view}`}
          element={<AssignedDossier lang={lang} received={received} save={save} view={view} />} />)}
        <Route path="*" element={<Navigate to="/agency" replace />} />
      </Routes>
    </section>
  );
}

function Status({ lang, shipment }: { lang: Lang; shipment: ImporterShipment }) {
  const status = dossierStatus(shipment);
  return <span className={`cd-tag cd-tag-dossier ${status === 'action' ? 'cd-tag-warning' : 'cd-tag-info'}`}>{statusLabel(lang, status)}</span>;
}

function Dashboard({ lang, received, save }: { lang: Lang; received: ImporterShipment[]; save: Save }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const number = new Intl.NumberFormat(lang);
  const statuses = ['submitted', 'review', 'action', 'resubmitted', 'ready'] as const;
  const visible = received.filter((shipment) => {
    const { company, port, product } = shipment.details;
    const text = [shipment.id, company, port, product, label(lang, port), label(lang, product)].join(' ').toLowerCase();
    return (filter === 'all' || dossierStatus(shipment) === filter) && text.includes(query.trim().toLowerCase());
  });
  const deadlines = received.flatMap((shipment) => outstandingDocuments(shipment).map((entry) => ({ ...entry, shipment })))
    .sort((a, b) => a.days - b.days);
  const metrics = [
    [t('Received dossiers', 'প্রাপ্ত চালান'), received.length],
    [t('Action required', 'নথি জমা বাকি'), received.filter((shipment) => dossierStatus(shipment) === 'action').length],
    [t('Documents due within 3 days', '৩ দিনের মধ্যে জমা দেওয়ার নথি'), deadlines.filter(({ days }) => days >= 0 && days <= 3).length],
    [t('Overdue documents', 'জমার সময়সীমা পেরোনো নথি'), deadlines.filter(({ days }) => days < 0).length],
  ] as const;

  return <>
    <h1 className="cd-dense-h1">{t('C&F agency dashboard', 'সিএন্ডএফ এজেন্সি ড্যাশবোর্ড')}</h1>
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map(([title, count]) => (
        <div key={title} className="cd-surface p-5"><dt className="cd-small text-[#525252]">{title}</dt><dd className="mt-1 text-3xl font-bold tabular-nums">{number.format(count)}</dd></div>
      ))}
    </dl>
    <section className="cd-surface overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#161616]/15 p-4 sm:p-5">
        <h2 className="text-xl">{t('Received import dossiers', 'প্রাপ্ত আমদানি চালান')}</h2>
        {received.length > 0 && <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2">
            <Search size={18} aria-hidden="true" />
            <input type="search" className="cd-input w-full sm:w-56" aria-label={t('Search dossiers', 'চালান খুঁজুন')}
              placeholder={t('Search dossiers', 'চালান খুঁজুন')}
              value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <select className="cd-input" aria-label={t('Filter by status', 'চালানের অবস্থা অনুযায়ী দেখুন')} value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">{t('All statuses', 'সব চালান দেখুন')}</option>
            {statuses.map((status) => <option key={status} value={status}>{statusLabel(lang, status)}</option>)}
          </select>
        </div>}
      </div>
      {visible.length === 0 ? <div className="grid justify-items-center gap-3 px-5 py-10 text-center text-[#525252]">
        <FolderOpen size={30} aria-hidden="true" />
        <p>{received.length ? t('No dossiers match your search.', 'খোঁজের সঙ্গে কোনো চালান মেলেনি।')
          : t('Dossiers appear here after an importer submits them.', 'আমদানিকারক জমা দিলে চালান এখানে দেখা যাবে।')}</p>
      </div> : (
        <ul className="divide-y divide-[#161616]/15">
          {visible.map((shipment) => {
            const { count, total, missing } = collectionProgress(shipment);
            const requested = outstandingDocuments(shipment).filter((entry) => entry.note).length +
              Object.values(shipment.agency?.evidenceRequests ?? {}).filter((request) => !request.resolved).length;
            const acceptedChecks = declarationReadiness(shipment).checks.filter((entry) => entry.accepted);
            return <li key={shipment.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4 sm:p-5">
              <div className="min-w-0 flex-1 basis-48">
                <p className="cd-mono cd-small text-[#0f62fe]">{shipment.id}</p>
                <h3 className="break-words text-lg">{shipment.details.company}</h3>
                <p className="cd-small text-[#525252]">{label(lang, shipment.details.port)} · {label(lang, shipment.details.product)}</p>
              </div>
              <div className="min-w-36">
                <p className="cd-small">{t(`${number.format(count)} of ${number.format(total)} collected`, `${number.format(total)}টির মধ্যে ${number.format(count)}টি সংগ্রহ হয়েছে`)}</p>
                <p className="cd-small text-[#525252]">{t(`${number.format(missing.length)} required missing`, `প্রয়োজনীয় ${number.format(missing.length)}টি নথি বাকি`)}</p>
              </div>
              <div className="min-w-32">
                <Status lang={lang} shipment={shipment} />
                {acceptedChecks.length > 0 && <details className="cd-small mt-1">
                  <summary className="cursor-pointer font-medium">{t('Accepted checks', 'গৃহীত যাচাই')} · {number.format(acceptedChecks.length)}</summary>
                  <ul className="mt-1 space-y-1">{acceptedChecks.map(({ check }) => <li key={check.id}>{check.title[lang === 'bn' ? 1 : 0]}</li>)}</ul>
                </details>}
                {requested > 0 && <p className="cd-small mt-1">{t(`${number.format(requested)} open request${requested === 1 ? '' : 's'}`, `${number.format(requested)}টি অনুরোধ বাকি`)}</p>}
              </div>
              <Link className="cd-btn cd-btn-primary cd-btn-plain" to={`dossiers/${shipment.id}`} onClick={() => {
                if (!shipment.agency?.opened) save({ ...shipment, agency: { ...shipment.agency, opened: true } });
              }}>{t('Review', 'পর্যালোচনা করুন')}<ArrowRight size={17} aria-hidden="true" /></Link>
            </li>;
          })}
        </ul>
      )}
    </section>
    <section className="cd-surface p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-xl"><CalendarClock size={21} aria-hidden="true" />{t('Document deadline tracker', 'নথি জমার সময়সীমা')}</h2>
      {!deadlines.length ? <p className="mt-4 text-[#525252]">{t('No outstanding document deadlines.', 'নথি জমার কোনো সময়সীমা নেই')}</p> :
        <ul className="mt-3 divide-y divide-[#161616]/15">
          {deadlines.map(({ shipment, doc, target, days }) => (
            <li key={`${shipment.id}-${doc.id}`} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3">
              <div className="min-w-0 flex-1 basis-48">
                <p className="font-medium">{label(lang, doc.name)}</p>
                <Link className="cd-small cd-mono" to={`dossiers/${shipment.id}`}>{shipment.id}</Link>
                {doc.stage === 'later' && <span className="cd-small ml-2 text-[#525252]">{t('Later clearance', 'পরবর্তী ছাড়পত্র')}</span>}
              </div>
              <span className={`cd-tag ${days < 0 ? 'cd-tag-error' : days <= 3 ? 'cd-tag-warning' : 'cd-tag-neutral'}`}>{dueLabel(lang, days)}</span>
              <input type="date" required className="cd-input max-w-full" value={target}
                aria-label={`${t('Target date', 'লক্ষ্য তারিখ')} · ${label(lang, doc.name)} · ${shipment.id}`}
                onChange={(event) => {
                  if (!event.currentTarget.validity.valid) return;
                  save({ ...shipment, agency: { ...shipment.agency, targets: { ...shipment.agency?.targets, [doc.id]: event.currentTarget.value } } });
                }} />
            </li>
          ))}
        </ul>}
    </section>
  </>;
}

function AssignedDossier({ lang, received, save, collect = false, group, view }: {
  lang: Lang; received: ImporterShipment[]; save: Save; collect?: boolean; group?: CheckGroup; view?: 'declaration' | 'report';
}) {
  const { id } = useParams();
  const shipment = received.find((entry) => entry.id === id);
  if (!shipment) return <Navigate to="/agency" replace />;
  if (view) return <DeclarationWorkspace key={`${shipment.id}-${view}`} lang={lang} shipment={shipment} view={view} />;
  if (group) return <ReviewWorkspace lang={lang} shipment={shipment} save={save} group={group} />;
  if (collect && !collectionDocuments(shipment.details).length) return <Navigate to={`/agency/dossiers/${shipment.id}`} replace />;
  return <>
    <div>
      <p className="cd-small cd-mono font-medium text-[#0f62fe]">{shipment.id}</p>
      {collect && <p className="cd-small mt-1">{tr(lang, 'Collecting on behalf of the importer', 'আমদানিকারকের পক্ষে নথি সংগ্রহ')}</p>}
    </div>
    {collect ? <DocumentCollection key={shipment.id} lang={lang} shipment={shipment} save={save} />
      : <ReceivedDocuments key={shipment.id} lang={lang} shipment={shipment} save={save} />}
  </>;
}

function ReceivedDocuments({ lang, shipment, save }: { lang: Lang; shipment: ImporterShipment; save: Save }) {
  const [selected, setSelected] = useState('');
  const [requesting, setRequesting] = useState('');
  const [note, setNote] = useState('');
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const documents = dossierDocuments(shipment);
  const preview = documents.find((doc) => doc.id === selected && isCollected(shipment, doc));
  const progress = collectionProgress(shipment);
  const number = new Intl.NumberFormat(lang);

  return <>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="cd-dense-h1">{shipment.details.company}</h1>
        <p className="mt-1 text-[#525252]">{label(lang, shipment.details.port)} · {label(lang, shipment.details.product)} · {label(lang, shipment.details.origin)}</p>
      </div>
      <Status lang={lang} shipment={shipment} />
      <div className="flex flex-wrap gap-2">
        {documents.length > 0 && <Link className="cd-btn cd-btn-secondary cd-btn-plain" to="collect">{t('Open importer workspace', 'আমদানিকারকের কর্মক্ষেত্র খুলুন')}<ArrowRight size={17} aria-hidden="true" /></Link>}
        {isWalkthroughShipment(shipment.details) && <RunChecks lang={lang} shipment={shipment} save={save} />}
      </div>
    </div>
    {isWalkthroughShipment(shipment.details) && <DossierNav lang={lang} shipment={shipment} active="received" />}
    <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[1fr_1fr]">
      <section className="cd-surface min-w-0 overflow-hidden">
        <div className="border-b border-[#161616]/15 p-4">
          <h2 className="flex items-center gap-2 text-xl"><ClipboardList size={21} aria-hidden="true" />{t('Received documents', 'প্রাপ্ত নথি')}</h2>
          <p className="cd-small mt-1 text-[#525252]">{t(`${number.format(progress.count)} of ${number.format(progress.total)} required documents collected`, `প্রয়োজনীয় ${number.format(progress.total)}টি নথির মধ্যে ${number.format(progress.count)}টি সংগ্রহ হয়েছে`)}</p>
          {!shipment.agency?.opened && <button type="button" className="cd-btn cd-btn-secondary mt-3" onClick={() => {
            save({ ...shipment, agency: { ...shipment.agency, opened: true } });
          }}>{t('Start review', 'পর্যালোচনা শুরু করুন')}</button>}
        </div>
        <ul className="divide-y divide-[#161616]/15">
          {documents.map((doc) => {
            const uploaded = isCollected(shipment, doc);
            const request = shipment.agency?.requests?.[doc.id];
            const name = label(lang, doc.name);
            return <li key={doc.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="min-w-0 flex-1 text-base">{name}</h3>
                <span className={`cd-tag ${uploaded ? 'cd-tag-success' : 'cd-tag-neutral'}`}>
                  {uploaded ? (doc.stage === 'reference' ? t('Recorded', 'রেফারেন্স যোগ করা হয়েছে') : t('Uploaded', 'নথি সংযুক্ত আছে'))
                    : doc.stage === 'later' ? t('Later clearance', 'ছাড়পত্র পরে জমা হবে')
                    : doc.stage === 'reference' ? t('Not recorded', 'রেফারেন্স যোগ করা বাকি') : t('Not uploaded', 'নথি জমা বাকি')}
                </span>
              </div>
              {request && !uploaded && <p className="cd-small mt-2 break-words text-[#684e00]">{t('Request sent', 'অনুরোধ পাঠানো হয়েছে')} · {request}</p>}
              {uploaded ? <button type="button" className="cd-btn cd-btn-text mt-1" aria-label={`${t('Preview', 'পূর্বরূপ')} · ${name}`} aria-pressed={selected === doc.id}
                onClick={() => { setSelected(doc.id); document.getElementById('dossier-preview')?.focus(); }}>{t('Preview', 'পূর্বরূপ')}</button>
                : !request && requesting !== doc.id && <button type="button" className="cd-btn cd-btn-text mt-1"
                  aria-label={`${t('Request document', 'নথির অনুরোধ করুন')} · ${name}`}
                  onClick={() => { setRequesting(doc.id); setNote(''); }}>{t('Request document', 'নথির অনুরোধ করুন')}</button>}
              {requesting === doc.id && !uploaded && !request && <form className="mt-2" onSubmit={(event) => {
                event.preventDefault();
                if (!note.trim()) return;
                save({ ...shipment, agency: { ...shipment.agency, opened: true, requests: { ...shipment.agency?.requests, [doc.id]: note.trim() } } });
                setRequesting('');
              }}>
                <label className="cd-small grid gap-1">
                  {t('Instructions for the importer', 'আমদানিকারকের জন্য নির্দেশনা')}
                  <textarea className="cd-input w-full" required maxLength={500} rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="submit" className="cd-btn cd-btn-primary" disabled={!note.trim()}>{t('Send request', 'অনুরোধ পাঠান')}</button>
                  <button type="button" className="cd-btn cd-btn-text" onClick={() => setRequesting('')}>{t('Cancel', 'বাতিল')}</button>
                </div>
              </form>}
            </li>;
          })}
        </ul>
      </section>
      <div className="min-w-0 space-y-4 lg:sticky lg:top-24">
        <aside id="dossier-preview" tabIndex={-1} className="cd-surface scroll-mt-24 overflow-hidden">
          <h2 className="border-b border-[#161616]/15 p-4 text-lg">{preview ? label(lang, preview.name) : t('Document preview', 'নথির পূর্বরূপ')}</h2>
          {preview?.stage === 'reference' ? <p className="cd-mono break-all p-4">{shipment.manifestReference}</p>
            : preview ? <DocumentPreview key={preview.id} lang={lang} item={preview} attachment={shipment.attachments[preview.id]} />
            : <p className="cd-small p-4 text-[#525252]">{t('Select an uploaded document to view it here.', 'পূর্বরূপ দেখতে আপলোড করা একটি নথি বেছে নিন।')}</p>}
        </aside>
        {collectionDocuments(shipment.details).some((doc) => doc.stage === 'supporting') && <fieldset className="cd-surface space-y-2 p-4">
          <legend className="px-1 text-lg font-bold">{t('Additional required documents', 'অতিরিক্ত প্রয়োজনীয় নথি')}</legend>
          {collectionDocuments(shipment.details).filter((doc) => doc.stage === 'supporting').map((doc) => {
            const required = shipment.agency?.requiredSupporting ?? [];
            return <label key={doc.id} className="flex items-center gap-2">
              <input type="checkbox" checked={required.includes(doc.id)} onChange={(event) => {
                const requiredSupporting = event.target.checked ? [...required, doc.id] : required.filter((id) => id !== doc.id);
                save({ ...shipment, agency: { ...shipment.agency, requiredSupporting } });
              }} />
              {label(lang, doc.name)}
            </label>;
          })}
        </fieldset>}
      </div>
    </div>
  </>;
}
