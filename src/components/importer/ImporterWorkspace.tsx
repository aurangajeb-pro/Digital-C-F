import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router';
import { ArrowRight, Bell, CheckCircle2, FileText, Plus, Upload } from 'lucide-react';
import { label, tr } from '../../data/catalog';
import type { Lang } from '../../types/cleardesk';
import { replacementIsCurrent, reviewChecks } from '../../data/reviewChecks';
import { EvidenceDocuments } from '../agency/ReviewWorkspace';
import { ReplacementPanel } from './ReplacementPanel';
import { DocumentPreview, UploadPreview } from './DocumentPreview';
import { ShipmentDetailsView } from './ShipmentDetailsView';
import { dossierStatus, dueLabel, outstandingDocuments, statusLabel } from './dossierTracking';
import {
  collectionDocuments, collectionProgress, dossierDocuments, isCollected, isWalkthroughShipment, newShipment,
  type CollectionDocument, type ImporterShipment, type ShipmentDetails,
} from './shipments';

const base = '/importer/shipments';

function importerNotifications(shipments: ImporterShipment[]) {
  return shipments.filter((shipment) => shipment.status === 'submitted').flatMap((shipment) => [
    ...Object.entries(shipment.agency?.evidenceRequests ?? {}).flatMap(([checkId, request]) => {
      const doc = dossierDocuments(shipment).find((entry) => entry.id === request.documentId);
      if (!doc || request.resolved || replacementIsCurrent(shipment, request)) return [];
      return [{
        id: `${shipment.id}-correction-${checkId}`, shipmentId: shipment.id, name: doc.name, note: request.note,
        category: 'replacement' as const, days: undefined, to: `${base}/${shipment.id}/submitted?replacement=${encodeURIComponent(checkId)}`,
      }];
    }),
    ...outstandingDocuments(shipment).filter(({ days, note }) => days <= 3 || note).map(({ doc, note, days }) => ({
      id: `${shipment.id}-document-${doc.id}`, shipmentId: shipment.id, name: doc.name, note, days,
      category: note ? 'request' as const : 'deadline' as const,
      to: `${base}/${shipment.id}/requests?document=${encodeURIComponent(doc.id)}`,
    })),
  ]).sort((a, b) => Number(a.category === 'deadline') - Number(b.category === 'deadline') || (a.days ?? 0) - (b.days ?? 0));
}

function ImporterNotifications({ lang, items }: { lang: Lang; items: ReturnType<typeof importerNotifications> }) {
  const t = (en: string, bn: string) => tr(lang, en, bn);
  return <>
    <h1>{t('Importer notifications', 'আমদানিকারকের বিজ্ঞপ্তি')}</h1>
    {items.length ? <ul className="mt-5 grid gap-3">
      {items.map((item) => <li key={item.id}>
        <Link to={item.to} className="cd-surface cd-btn-plain flex items-center justify-between gap-3 p-4 text-[#161616] hover:border-[#0f62fe]">
          <div className="min-w-0">
            <p className="cd-small cd-mono text-[#0f62fe]">{item.shipmentId}</p>
            <p className="font-bold">{label(lang, item.name)}</p>
            <p className="cd-small mt-1">{item.category === 'replacement' ? t('Replacement requested', 'বদলি নথির অনুরোধ')
              : item.category === 'request' ? t('Document requested', 'নথির অনুরোধ') : t('Deadline warning', 'সময়সীমার সতর্কতা')}
              {item.days !== undefined && item.days <= 3 && <> · {dueLabel(lang, item.days)}</>}</p>
            {item.note && <p className="cd-small mt-1 break-words text-[#525252]">{item.note}</p>}
          </div>
          <ArrowRight size={18} className="shrink-0" aria-hidden="true" />
        </Link>
      </li>)}
    </ul> : <p className="cd-surface mt-5 p-5">{t('No document requests or upcoming deadlines.', 'নথির অনুরোধ বা আসন্ন সময়সীমা নেই।')}</p>}
  </>;
}

export function ImporterWorkspace({ lang, shipments, save }: {
  lang: Lang; shipments: ImporterShipment[]; save: (shipment: ImporterShipment) => void;
}) {
  const navigate = useNavigate();
  const notifications = importerNotifications(shipments);

  function startShipment() {
    const shipment = newShipment(shipments);
    save(shipment);
    navigate(`${base}/${shipment.id}/details`);
  }

  return (
    <section className="mx-auto max-w-[1080px] px-5 py-9 sm:px-8 md:py-12">
      <div className="mb-3 flex justify-end">
        <Link className="cd-btn cd-btn-secondary cd-btn-plain" to="/importer/notifications">
          <Bell size={17} aria-hidden="true" />{tr(lang, 'Notifications', 'বিজ্ঞপ্তি')}
          <span className="cd-tag cd-tag-info">{new Intl.NumberFormat(lang).format(notifications.length)}</span>
        </Link>
      </div>
      <Routes>
        <Route index element={<ShipmentDashboard lang={lang} shipments={shipments} onNew={startShipment} />} />
        <Route path="notifications" element={<ImporterNotifications lang={lang} items={notifications} />} />
        <Route path="shipments/:id/details" element={<ShipmentView lang={lang} shipments={shipments} save={save} view="details" />} />
        <Route path="shipments/:id/documents" element={<ShipmentView lang={lang} shipments={shipments} save={save} view="documents" />} />
        <Route path="shipments/:id/submitted" element={<ShipmentView lang={lang} shipments={shipments} save={save} view="submitted" />} />
        <Route path="shipments/:id/requests" element={<ShipmentView lang={lang} shipments={shipments} save={save} view="requests" />} />
        <Route path="*" element={<Navigate to="/importer" replace />} />
      </Routes>
    </section>
  );
}

function ShipmentDashboard({ lang, shipments, onNew }: {
  lang: Lang; shipments: ImporterShipment[]; onNew: () => void;
}) {
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const navigate = useNavigate();
  const number = (value: number) => new Intl.NumberFormat(lang).format(value);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1>{t('Import shipments', 'আমদানি চালান')}</h1>
        {!!shipments.length && <button type="button" onClick={onNew} className="cd-btn cd-btn-primary"><Plus size={19} aria-hidden="true" />{t('New shipment', 'নতুন চালান')}</button>}
      </div>
      {!shipments.length ? (
        <div className="cd-surface mt-7 flex flex-col items-center px-6 py-14 text-center">
          <div className="mb-4 grid size-14 place-items-center rounded-lg bg-[#edf5ff] text-[#0f62fe]"><FileText size={27} aria-hidden="true" /></div>
          <h2>{t('No shipments yet', 'এখনো কোনো চালান নেই')}</h2>
          <p className="mt-2 text-[#525252]">{t('Create a shipment to begin collecting documents.', 'নথি সংগ্রহ শুরু করতে একটি চালান তৈরি করুন।')}</p>
          <button type="button" onClick={onNew} className="cd-btn cd-btn-primary mt-5"><Plus size={19} aria-hidden="true" />{t('New shipment', 'নতুন চালান')}</button>
        </div>
      ) : (
        <ul className="mt-7 grid gap-3" aria-label={t('Shipment history', 'চালানের ইতিহাস')}>
          {shipments.map((shipment) => {
            const progress = collectionProgress(shipment);
            const submitted = shipment.status === 'submitted';
            return (
              <li key={shipment.id} className="cd-surface flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-5">
                <div className="min-w-0 flex-1">
                  <p className="cd-small cd-mono text-[#525252]">{shipment.id}</p>
                  <h2 className="break-words text-xl">{shipment.details.company || t('New shipment', 'নতুন চালান')}</h2>
                  {shipment.details.product && <p className="cd-small mt-0.5">{label(lang, shipment.details.product)} · {label(lang, shipment.details.port)}</p>}
                </div>
                <div>
                  <span className={`cd-tag cd-tag-dossier ${submitted ? 'cd-tag-info' : 'cd-tag-neutral'}`}>{statusLabel(lang, dossierStatus(shipment))}</span>
                  {!!progress.total && <p className="cd-small mt-1">{t(`${number(progress.count)} of ${number(progress.total)} collected`, `${number(progress.total)}টির মধ্যে ${number(progress.count)}টি সংগ্রহ হয়েছে`)}</p>}
                </div>
                <button type="button" className="cd-btn cd-btn-secondary" onClick={() =>
                  navigate(`${base}/${shipment.id}/${submitted ? 'submitted' : isWalkthroughShipment(shipment.details) ? 'documents' : 'details'}`)}>
                  {submitted ? t('View submission', 'জমা দেওয়া চালান দেখুন') : t('Continue', 'এগিয়ে যান')}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function ShipmentView({ lang, shipments, save, view }: {
  lang: Lang; shipments: ImporterShipment[]; save: (shipment: ImporterShipment) => void;
  view: 'details' | 'documents' | 'submitted' | 'requests';
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const targetDocument = search.get('document');
  const targetReplacement = search.get('replacement');
  const shipment = shipments.find((item) => item.id === id);
  if (!shipment) return <Navigate to="/importer" replace />;
  const url = `${base}/${shipment.id}`;
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const details = shipment.details;
  const valid = isWalkthroughShipment(details);
  const postSubmission = view === 'submitted' || view === 'requests';
  if (postSubmission && shipment.status !== 'submitted') return <Navigate to={`${url}/details`} replace />;
  if (!postSubmission && shipment.status === 'submitted') return <Navigate to={`${url}/submitted`} replace />;
  const requests = view === 'requests' ? outstandingDocuments(shipment).filter((entry) =>
    targetDocument ? entry.doc.id === targetDocument && (entry.note || entry.days <= 3) : entry.note) : [];
  if (view === 'requests' && !requests.length) return <Navigate to={`${url}/submitted`} replace />;
  if (view === 'documents' && !valid) return <Navigate to={`${url}/details`} replace />;

  function updateDetails(next: ShipmentDetails) {
    const nextDocuments = new Set(collectionDocuments(next).map((document) => document.id));
    const orphaned = collectionDocuments(details).some((document) => shipment?.attachments[document.id] && !nextDocuments.has(document.id));
    if (orphaned && !window.confirm(t(
      'This change hides a document from the checklist. Its attachment will stay with the draft.',
      'এই পরিবর্তনে একটি নথি তালিকা থেকে লুকানো হবে। সংযুক্তি খসড়ায় থাকবে।',
    ))) return false;
    if (shipment) save({ ...shipment, details: next });
    return true;
  }

  return (
    <>
      <p className="cd-small cd-mono mb-2 font-medium text-[#0f62fe]">{shipment.id}</p>
      {view === 'details' && <ShipmentDetailsView lang={lang} details={details} onChange={updateDetails}
        onContinue={() => navigate(`${url}/documents`)} />}
      {view === 'documents' && <DocumentCollection key={shipment.id} lang={lang} shipment={shipment} save={save}
        onEdit={() => navigate(`${url}/details`)}
        onSubmit={() => {
          save({ ...shipment, status: 'submitted', submittedAt: new Date().toISOString() });
          navigate(`${url}/submitted`, { replace: true });
        }} />}
      {view === 'submitted' && <Submission key={targetReplacement ?? ''} lang={lang} shipment={shipment} save={save}
        targetReplacement={targetReplacement} />}
      {view === 'requests' && <DocumentCollection key={`${shipment.id}-${targetDocument ?? ''}`} lang={lang} shipment={shipment} save={save}
        requestedIds={requests.map(({ doc }) => doc.id)} openDocumentId={targetDocument} />}
    </>
  );
}

export function DocumentCollection({ lang, shipment, save, onEdit, onSubmit, requestedIds, openDocumentId }: {
  lang: Lang; shipment: ImporterShipment; save: (shipment: ImporterShipment) => void;
  onEdit?: () => void; onSubmit?: () => void; requestedIds?: string[]; openDocumentId?: string | null;
}) {
  const documents = dossierDocuments(shipment).filter((doc) => !requestedIds || requestedIds.includes(doc.id));
  const [previewId, setPreviewId] = useState('');
  const [upload, setUpload] = useState(() => documents.find((doc) => doc.id === openDocumentId));
  const [error, setError] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const previewPanel = useRef<HTMLElement>(null);
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const number = (value: number) => new Intl.NumberFormat(lang).format(value);
  const { count, total, missing } = collectionProgress(shipment);
  const selected = documents.find((item) => item.id === previewId) ?? documents[0];

  function attachSample(item: CollectionDocument) {
    save({ ...shipment, attachments: { ...shipment.attachments, [item.id]: { kind: 'sample', version: crypto.randomUUID() } } });
    setPreviewId(item.id);
    setUpload(undefined);
    setError(false);
    setConfirm(false);
  }

  function remove(item: CollectionDocument) {
    if (item.stage === 'reference') save({ ...shipment, manifestReference: '' });
    else {
      const attachments = { ...shipment.attachments };
      delete attachments[item.id];
      save({ ...shipment, attachments });
    }
    setConfirm(false);
  }

  function documentCard(item: CollectionDocument) {
    const attachment = shipment.attachments[item.id];
    const reference = item.stage === 'reference';
    const attached = isCollected(shipment, item);
    const name = label(lang, item.name);
    return (
      <li key={item.id} className={`cd-surface p-4 ${selected.id === item.id ? 'border-[#0f62fe]' : ''}`}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="min-w-0 flex-1 text-base">{name}</h3>
          <span className={`cd-tag ${attached ? 'cd-tag-success' : 'cd-tag-neutral'}`}>
            {reference
              ? (attached ? t('Recorded', 'রেফারেন্স যোগ করা হয়েছে') : t('Not recorded', 'রেফারেন্স যোগ করা বাকি'))
              : (attached ? t('Uploaded', 'নথি সংযুক্ত আছে') : t('Not uploaded', 'নথি জমা বাকি'))}
          </span>
        </div>
        <p className="cd-small mt-1 text-[#525252]">{label(lang, item.issuer)} · {item.purpose[lang === 'bn' ? 1 : 0]}</p>
        {requestedIds && <p className="cd-small mt-2 break-words font-medium">{shipment.agency?.requests?.[item.id]}</p>}
        {reference && attached && <p className="cd-small cd-mono mt-1 break-all">{shipment.manifestReference}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="cd-btn cd-btn-secondary" aria-label={reference
            ? t('Record manifest reference', 'ম্যানিফেস্ট রেফারেন্স লিখুন')
            : `${attached ? t('Replace', 'বদলান') : t('Upload', 'আপলোড করুন')} · ${name}`}
            onClick={() => { setPreviewId(item.id); setUpload(item); }}>
            <Upload size={17} aria-hidden="true" />
            {reference ? (attached ? t('Edit reference', 'রেফারেন্স সম্পাদনা করুন') : t('Record reference', 'রেফারেন্স লিখুন'))
              : attached ? t('Replace', 'বদলান') : t('Upload', 'আপলোড করুন')}
          </button>
          <button type="button" className="cd-btn cd-btn-text" aria-label={`${t('Preview', 'পূর্বরূপ')} · ${name}`}
            aria-pressed={selected.id === item.id} onClick={() => {
              setPreviewId(item.id);
              if (window.matchMedia('(max-width: 1023px)').matches) {
                previewPanel.current?.focus();
                previewPanel.current?.scrollIntoView({ block: 'start' });
              }
            }}>{t('Preview', 'পূর্বরূপ')}</button>
          {!requestedIds && (attached || attachment) && <button type="button" className="cd-btn cd-btn-text" aria-label={`${t('Remove', 'সরান')} · ${name}`}
            onClick={() => remove(item)}>{t('Remove', 'সরান')}</button>}
        </div>
      </li>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1>{openDocumentId ? t('Document upload', 'নথি আপলোড')
            : requestedIds ? t('Requested documents', 'অনুরোধ করা নথি') : t('Collect documents', 'নথি সংগ্রহ করুন')}</h1>
          <p className="mt-2 text-[#525252]">{shipment.details.company} · {label(lang, shipment.details.product)} · {label(lang, shipment.details.port)}</p>
        </div>
        {onEdit && <button type="button" className="cd-btn cd-btn-secondary" onClick={onEdit}>{t('Edit shipment details', 'চালানের বিবরণ সম্পাদনা করুন')}</button>}
      </div>
      {onSubmit && <section className="cd-band mt-4 p-4">
        <h2 className="text-lg">{t('Documents for the two demo findings', 'ডেমোর দুটি সমস্যা দেখতে যে নথিগুলো লাগবে')}</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          <li>
            <strong>{t('Verification · Quantity mismatch', 'তথ্য যাচাই · পরিমাণে অসামঞ্জস্য')}</strong>
            <p className="cd-small mt-1">{t('Upload the Commercial Invoice and Packing List. Their sample quantities differ.', 'বাণিজ্যিক চালান ও প্যাকিং তালিকা আপলোড করুন। নমুনা দুটির পরিমাণ আলাদা।')}</p>
          </li>
          <li>
            <strong>{t('Compliance · Missing batch attestation', 'মানদণ্ড যাচাই · লটের প্রত্যয়ন অনুপস্থিত')}</strong>
            <p className="cd-small mt-1">{t('Upload the Fitness for Human Consumption Certificate. The sample omits the batch attestation.', 'মানবভোগের উপযোগিতা সনদ আপলোড করুন। নমুনাটিতে লটের প্রত্যয়ন উল্লেখ নেই।')}</p>
          </li>
        </ul>
        <p className="cd-small mt-3">{t('Submit the dossier, sign in as C&F, and choose Run verification. Review the findings under Verification and Compliance.', 'চালান জমা দিয়ে সিএন্ডএফ হিসেবে লগইন করুন এবং তথ্য যাচাই চালান। এরপর তথ্য যাচাই ও মানদণ্ড যাচাই বিভাগে সমস্যাগুলো পর্যালোচনা করুন।')}</p>
      </section>}
      <div className="cd-surface my-6 p-4">
        <label className="block font-medium" htmlFor="collection-progress">
          {t(`${number(count)} of ${number(total)} required documents collected`, `প্রয়োজনীয় ${number(total)}টি নথির মধ্যে ${number(count)}টি সংগ্রহ হয়েছে`)}
        </label>
        <progress id="collection-progress" className="mt-2 block h-2 w-full overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-[#edf5ff] [&::-webkit-progress-value]:bg-[#0f62fe] [&::-moz-progress-bar]:bg-[#0f62fe]" max={total} value={count} />
      </div>
      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[1.15fr_1fr]">
        <div className="min-w-0 space-y-5">
          {([
            [undefined, t('Required documents', 'প্রয়োজনীয় নথি')],
            ['supporting', t('Supporting documents', 'সহায়ক নথি')],
            ['reference', t('Carrier reference', 'পরিবহন রেফারেন্স')],
            ['later', t('Later clearance', 'পরবর্তী ছাড়পত্র')],
          ] as const).filter(([stage]) => documents.some((item) => item.stage === stage)).map(([stage, title]) => (
            <section key={stage ?? 'required'}>
              <h2 className="mb-2 text-lg">{title}</h2>
              <ul className="grid gap-2.5">{documents.filter((item) => item.stage === stage).map(documentCard)}</ul>
            </section>
          ))}
        </div>
        <aside ref={previewPanel} tabIndex={-1} aria-labelledby="document-preview-title"
          className="cd-surface min-w-0 scroll-mt-36 overflow-hidden lg:sticky lg:top-24">
          <div className="border-b border-[#0f62fe]/20 p-4">
            <h2 id="document-preview-title" className="text-lg">{label(lang, selected.name)}</h2>
            <p className="cd-small mt-1 text-[#525252]">{selected.purpose[lang === 'bn' ? 1 : 0]}</p>
          </div>
          <DocumentPreview key={selected.id} lang={lang} item={selected} attachment={shipment.attachments[selected.id]} showSample={selected.stage === 'reference'} />
        </aside>
      </div>
      {onSubmit && <div className="cd-surface mt-6 p-4 sm:p-5">
        {confirm ? (
          <>
            <h2 className="text-lg">{t('Submit this dossier?', 'এই চালানের নথি জমা দেবেন?')}</h2>
            {!!missing.length && <>
              <p className="mt-1 text-[#525252]">{t('These documents are still missing:', 'এই নথিগুলো এখনো যুক্ত হয়নি:')}</p>
              <ul className="cd-small mt-2 grid list-disc gap-x-6 pl-5 sm:grid-cols-2">{missing.map((item) => <li key={item.id}>{label(lang, item.name)}</li>)}</ul>
            </>}
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button type="button" className="cd-btn cd-btn-secondary" onClick={() => setConfirm(false)}>{t('Keep collecting', 'সংগ্রহ চালিয়ে যান')}</button>
              <button type="button" className="cd-btn cd-btn-primary" onClick={onSubmit}>{t('Confirm submission', 'জমা নিশ্চিত করুন')}</button>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg">{t('Submit to C&F agency', 'সিএন্ডএফ এজেন্সিতে জমা দিন')}</h2>
              {!!missing.length && <p className="cd-small text-[#525252]">{t(`${number(missing.length)} required documents still missing`, `প্রয়োজনীয় ${number(missing.length)}টি নথি এখনো যুক্ত হয়নি`)}</p>}
              {error && <p role="alert" className="cd-small mt-1 text-[#a2191f]">{t('Attach at least one document before submitting.', 'জমা দেওয়ার আগে অন্তত একটি নথি যুক্ত করুন।')}</p>}
            </div>
            <button type="button" className="cd-btn cd-btn-primary" onClick={() => {
              const hasDocument = documents.some((item) => item.stage !== 'reference' && shipment.attachments[item.id]?.kind === 'sample');
              setError(!hasDocument);
              setConfirm(hasDocument);
            }}>
              {t('Submit dossier', 'চালানের নথি জমা দিন')} <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>}
      {upload && <UploadPreview key={upload.id} lang={lang} item={upload}
        isReplace={!!shipment.attachments[upload.id]} reference={shipment.manifestReference}
        onClose={() => setUpload(undefined)}
        onChooseSample={() => attachSample(upload)}
        onSaveReference={(manifestReference) => {
          save({ ...shipment, manifestReference });
          setUpload(undefined);
        }} />}
    </>
  );
}

function Submission({ lang, shipment, save, targetReplacement }: {
  lang: Lang; shipment: ImporterShipment; save: (shipment: ImporterShipment) => void; targetReplacement: string | null;
}) {
  const navigate = useNavigate();
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const { count, total, missing } = collectionProgress(shipment);
  const number = (value: number) => new Intl.NumberFormat(lang).format(value);
  const outstanding = outstandingDocuments(shipment);
  const requests = outstanding.filter((entry) => entry.note);
  const reminders = outstanding.filter((entry) => entry.days <= 3);
  const status = dossierStatus(shipment);
  const corrections = shipment.agency?.evidenceRequests;
  const showCorrections = reviewChecks.some((check) => corrections?.[check.id]);
  const replacementTarget = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!targetReplacement) return;
    const frame = requestAnimationFrame(() => replacementTarget.current?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [targetReplacement]);
  return (
    <div className={`cd-surface mt-4 p-6 sm:p-9 ${showCorrections ? '' : 'max-w-[660px]'}`}>
      <CheckCircle2 size={32} className="mb-3 text-[#0f62fe]" aria-hidden="true" />
      <h1>{t('Dossier submitted', 'চালানের নথি জমা হয়েছে')}</h1>
      <p className="mt-2">{shipment.details.company} · {label(lang, shipment.details.product)}</p>
      <p className="mt-2 text-[#525252]">{t(`${number(count)} of ${number(total)} required documents collected.`, `প্রয়োজনীয় ${number(total)}টি নথির মধ্যে ${number(count)}টি সংগ্রহ হয়েছে।`)} {' '}
        {status === 'submitted' ? t('Awaiting C&F review.', 'সিএন্ডএফ পর্যালোচনার অপেক্ষায়।') : statusLabel(lang, status)}</p>
      {!!requests.length && <section className="mt-4 rounded-md bg-[#edf5ff] p-4">
        <h2 className="text-lg">{t('Requests from your C&F agency', 'সিএন্ডএফ এজেন্সির অনুরোধ')}</h2>
        <ul className="mt-2 space-y-2">{requests.map(({ doc, note }) => <li key={doc.id}>
          <p className="font-medium">{label(lang, doc.name)}</p><p className="cd-small break-words">{note}</p>
        </li>)}</ul>
        <button type="button" className="cd-btn cd-btn-secondary mt-3" onClick={() => navigate(`${base}/${shipment.id}/requests`)}>{t('Open requested documents', 'অনুরোধ করা নথি খুলুন')}</button>
      </section>}
      {showCorrections && <section className="mt-4 rounded-md bg-[#edf5ff] p-4">
        <h2 className="text-lg">{t('Replacement requests', 'নথি বদলানোর অনুরোধ')}</h2>
        {reviewChecks.map((check) => {
          const request = corrections?.[check.id];
          if (!request) return null;
          const doc = dossierDocuments(shipment).find((item) => item.id === request.documentId);
          const targeted = targetReplacement === check.id;
          return <details key={check.id} open={targeted || undefined} ref={targeted ? replacementTarget : undefined} className="mt-3 scroll-mt-40">
            <summary className="cursor-pointer break-words font-medium text-[#0f62fe]">{label(lang, doc?.name ?? request.documentId)} · {check.title[lang === 'bn' ? 1 : 0]}</summary>
            {request.recipient === 'exporter' && <p className="my-2 font-medium">{t('Forward this request to the exporter.', 'অনুরোধটি রপ্তানিকারকের কাছে পাঠান।')}</p>}
            {request.location && <p className="my-2 break-words">{request.location}</p>}
            <p className="my-2 break-words">{request.note}</p>
            {doc && <ReplacementPanel lang={lang} shipment={shipment} check={check} request={request} document={doc} save={save} startOpen={targeted} />}
            <EvidenceDocuments lang={lang} shipment={shipment} check={check} fixtures={request.fixtures} issue={request.issue} />
          </details>;
        })}
      </section>}
      {!!reminders.length && <details className="mt-4">
        <summary className="cursor-pointer font-medium text-[#0f62fe]">{t('Document deadline reminders', 'নথি জমার সময়সীমার অনুস্মারক')} ({number(reminders.length)})</summary>
        <ul className="cd-small mt-2 list-disc space-y-1 pl-5">{reminders.map(({ doc, days }) => <li key={doc.id}>{label(lang, doc.name)} · {dueLabel(lang, days)}</li>)}</ul>
      </details>}
      {!!missing.length && <details className="mt-4">
        <summary className="cursor-pointer font-medium text-[#0f62fe]">{t('Missing documents', 'যুক্ত না হওয়া নথি')}</summary>
        <ul className="cd-small mt-2 list-disc pl-5">{missing.map((item) => <li key={item.id}>{label(lang, item.name)}</li>)}</ul>
      </details>}
      <button type="button" className="cd-btn cd-btn-primary mt-6" onClick={() => navigate('/importer')}>{t('Back to shipments', 'চালানের তালিকায় ফিরে যান')}</button>
    </div>
  );
}
