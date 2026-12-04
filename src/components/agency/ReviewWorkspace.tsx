import { useState } from 'react';
import { ArrowRight, ScanText } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { label, tr } from '../../data/catalog';
import { checkEvidence, evaluateCheck, replacementIsCurrent, reviewChecks, runDossierChecks, type CheckGroup } from '../../data/reviewChecks';
import type { Lang } from '../../types/cleardesk';
import { DocumentPreview } from '../importer/DocumentPreview';
import { dossierDocuments, isWalkthroughShipment, type EvidenceRequest, type ImporterShipment } from '../importer/shipments';

type Check = typeof reviewChecks[number];
type Save = (shipment: ImporterShipment) => void;

function currentReview(shipment: ImporterShipment, check: Check) {
  const result = evaluateCheck(shipment, check);
  const record = shipment.agency?.reviews?.[check.id];
  return result && record?.signature === result.signature ? { ...result, accepted: Boolean(record.accepted) } : undefined;
}

function verdict(lang: Lang, check: Check, passes: boolean) {
  if (check.group === 'compliance') return passes ? tr(lang, 'Compliant', 'মানদণ্ড পূরণ হয়েছে') : tr(lang, 'Non-compliant', 'মানদণ্ড পূরণ হয়নি');
  return passes ? tr(lang, 'No issue', 'তথ্য সামঞ্জস্যপূর্ণ') : tr(lang, 'Issue found', 'তথ্যে অসামঞ্জস্য আছে');
}

export function DossierNav({ lang, shipment, active }: {
  lang: Lang; shipment: ImporterShipment; active: CheckGroup | 'received' | 'declaration' | 'report';
}) {
  const base = `/agency/dossiers/${shipment.id}`;
  const items = [
    ['received', base, tr(lang, 'Received documents', 'প্রাপ্ত নথি')],
    ['verification', `${base}/verification`, tr(lang, 'Verification', 'তথ্য যাচাই')],
    ['compliance', `${base}/compliance`, tr(lang, 'Compliance', 'মানদণ্ড যাচাই')],
    ['declaration', `${base}/declaration`, tr(lang, 'Declaration preview', 'ঘোষণার প্রিভিউ')],
    ['report', `${base}/report`, tr(lang, 'Internal report', 'অভ্যন্তরীণ প্রতিবেদন')],
  ] as const;
  return <nav className="flex flex-wrap gap-2 border-b border-[#1F2D2C]/15 pb-3" aria-label={tr(lang, 'Dossier sections', 'চালানের বিভাগ')}>
    {items.map(([id, to, title]) => <Link key={id} to={to} aria-current={id === active ? 'page' : undefined}
      className={`cd-btn cd-btn-plain ${id === active ? 'cd-btn-primary' : 'cd-btn-text'}`}>{title}</Link>)}
  </nav>;
}

export function RunChecks({ lang, shipment, save }: { lang: Lang; shipment: ImporterShipment; save: Save }) {
  const navigate = useNavigate();
  return <button type="button" className="cd-btn cd-btn-primary" onClick={() => {
    save(runDossierChecks(shipment));
    navigate(`/agency/dossiers/${shipment.id}/verification`);
  }}><ScanText size={18} aria-hidden="true" />{tr(lang, 'Run verification', 'তথ্য যাচাই চালান')}</button>;
}

export function ReviewWorkspace({ lang, shipment, group, save }: { lang: Lang; shipment: ImporterShipment; group: CheckGroup; save: Save }) {
  const { checkId } = useParams();
  const base = `/agency/dossiers/${shipment.id}/${group}`;
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const index = lang === 'bn' ? 1 : 0;
  const checks = reviewChecks.filter((check) => check.group === group);
  const chosen = checks.find((check) => check.id === checkId);
  const result = chosen && currentReview(shipment, chosen);
  const request = chosen && shipment.agency?.evidenceRequests?.[chosen.id];

  if (!isWalkthroughShipment(shipment.details)) return <Navigate to={`/agency/dossiers/${shipment.id}`} replace />;
  if (checkId && (!chosen || (!result && !request))) return <Navigate to={base} replace />;
  return <>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="cd-small cd-mono text-[#276B6A]">{shipment.id}</p>
        <h1 className="cd-dense-h1">{shipment.details.company}</h1>
      </div>
      <RunChecks lang={lang} shipment={shipment} save={save} />
    </div>
    <DossierNav lang={lang} shipment={shipment} active={group} />
    {chosen ? <ReviewDetail key={chosen.id} lang={lang} shipment={shipment} check={chosen} result={result} request={request} save={save} /> :
      <section className="cd-surface overflow-hidden">
        <h2 className="border-b border-[#1F2D2C]/15 p-4 text-xl">{group === 'verification' ? t('Cross-document verification', 'নথির তথ্য তুলনা') : t('Compliance checks', 'মানদণ্ড যাচাই')}</h2>
        <ul className="divide-y divide-[#1F2D2C]/15">
          {checks.map((check) => {
            const completed = currentReview(shipment, check);
            const correction = shipment.agency?.evidenceRequests?.[check.id];
            const pending = correction && !correction.resolved ? correction : undefined;
            const resubmitted = pending && replacementIsCurrent(shipment, pending);
            const missing = check.sources.filter(([id]) => !shipment.attachments[id])
              .map(([id]) => dossierDocuments(shipment).find((doc) => doc.id === id)?.name ?? id);
            const status = pending && !resubmitted ? verdict(lang, check, false) : completed ? verdict(lang, check, completed.passes)
              : missing.length ? t('Not uploaded', 'প্রয়োজনীয় নথি জমা বাকি') : t('In verification', 'যাচাইয়ের অপেক্ষায়');
            const tone = pending && !resubmitted ? 'error' : completed ? completed.passes ? 'success' : 'error' : 'neutral';
            return <li key={check.id} className={`flex flex-wrap items-center gap-3 p-4 ${!completed && !pending ? 'bg-[#FFF8E8]' : ''}`}>
              <div className="min-w-0 flex-1 basis-56">
                <h3 className="text-base">{check.title[index]}</h3>
                {missing.length > 0 && <p className="cd-small mt-1 text-[#4A5958]">{missing.map((name) => label(lang, name)).join(' · ')}</p>}
              </div>
              <span className={`cd-tag cd-tag-${tone}`}>{status}</span>
              {pending && <span className="cd-small text-[#805117]">{resubmitted
                ? t('Replacement submitted', 'বদলি নথি জমা হয়েছে')
                : t('Under review', 'নথি সংশোধনের অপেক্ষায়')}</span>}
              {completed?.accepted && !pending && <span className="cd-tag cd-tag-success">{t('Accepted', 'কর্মকর্তা নিশ্চিত করেছেন')}</span>}
              {(completed || correction) && <Link className="cd-btn cd-btn-secondary cd-btn-plain" to={`${base}/${check.id}`}
                aria-label={`${t('Review', 'পর্যালোচনা করুন')} · ${check.title[index]}`}>{t('Review', 'পর্যালোচনা করুন')} <ArrowRight size={17} aria-hidden="true" /></Link>}
            </li>;
          })}
        </ul>
      </section>}
  </>;
}

export function EvidenceDocuments({ lang, shipment, check, fixtures, issue }: {
  lang: Lang; shipment: ImporterShipment; check: Check; fixtures: Record<string, string>; issue: boolean;
}) {
  const documents = dossierDocuments(shipment);
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const index = lang === 'bn' ? 1 : 0;
  return <div className="grid min-w-0 items-start gap-4 lg:grid-cols-2">
    {checkEvidence(check, fixtures).map((field) => {
      const doc = documents.find((item) => item.id === field.documentId);
      if (!doc) return null;
      return <section key={field.documentId} className="cd-surface min-w-0 overflow-hidden">
        <div className="border-b border-[#1F2D2C]/15 p-4">
          <h3 className="text-lg">{label(lang, doc.name)}</h3>
          <p className="cd-small text-[#4A5958]">{field.label[index]} · {t('Page', 'পৃষ্ঠা')} {new Intl.NumberFormat(lang).format(field.page)}</p>
          <p className="mt-1 break-words text-lg font-bold">{field.value}</p>
        </div>
        <DocumentPreview key={field.filename} lang={lang} item={doc} attachment={{ kind: 'sample', fixture: field.filename }}
          highlight={{ page: field.page, box: field.box, issue }} />
      </section>;
    })}
    {check.requirement && <section className="cd-surface p-4">
      <h3 className="text-lg">{t('Review criterion', 'যাচাইয়ের মানদণ্ড')}</h3>
      <p className="mt-2">{check.requirement[index]}</p>
      <p className="mt-3 cd-small text-[#4A5958]">{t('Source: Chocolate shipment walkthrough', 'উৎস: চকলেট চালানের ডেমো নির্দেশিকা')}</p>
    </section>}
  </div>;
}

function ReviewDetail({ lang, shipment, check, result, request, save }: {
  lang: Lang; shipment: ImporterShipment; check: Check; result: ReturnType<typeof currentReview>; request?: EvidenceRequest; save: Save;
}) {
  const [reviewNeeded, setReviewNeeded] = useState(false);
  const [documentId, setDocumentId] = useState('');
  const [note, setNote] = useState('');
  const [location, setLocation] = useState('');
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const index = lang === 'bn' ? 1 : 0;
  const documents = dossierDocuments(shipment);
  const pending = request && !request.resolved ? request : undefined;
  const resubmitted = pending && replacementIsCurrent(shipment, pending);
  const fixtures = pending && !resubmitted ? pending.fixtures : result?.fixtures;
  const issue = pending && !resubmitted ? pending.issue : !result?.passes;
  const displayRequestForm = result && !pending && (!result.passes || reviewNeeded);
  const values = fixtures ? checkEvidence(check, fixtures).map((field) => parseFloat(field.value.replaceAll(',', ''))) : [];
  const difference = issue && values.length === 2 && (check.id === 'weight' || check.id === 'quantity') ? Math.abs(values[0] - values[1]) : 0;
  const amount = new Intl.NumberFormat(lang).format(difference);
  const canAccept = result?.passes && (!pending || resubmitted);

  function accept() {
    if (!result || !canAccept) return;
    const agency = { ...shipment.agency, reviews: { ...shipment.agency?.reviews, [check.id]: { signature: result.signature, accepted: true } } };
    if (pending) agency.evidenceRequests = { ...agency.evidenceRequests, [check.id]: { ...pending, resolved: true } };
    save({ ...shipment, agency });
  }
  return <>
    <div className="flex flex-wrap items-center gap-3">
      <h2>{check.title[index]}</h2>
      {(result || (pending && !resubmitted)) && <span className={`cd-tag ${canAccept ? 'cd-tag-success' : 'cd-tag-error'}`}>{verdict(lang, check, Boolean(canAccept))}</span>}
      {pending && <span className="cd-small text-[#805117]">{resubmitted
        ? t('Replacement submitted', 'বদলি নথি জমা হয়েছে')
        : t('Under review', 'নথি সংশোধনের অপেক্ষায়')}</span>}
    </div>
    <section className="cd-surface p-4">
      {difference > 0 && <p className="mb-1 font-bold">{check.id === 'weight' ? t(`Difference: ${amount} kg`, `পার্থক্য: ${amount} কেজি`) : t(`Difference: ${amount} units`, `পার্থক্য: ${amount} একক`)}</p>}
      {request && !request.issue && <p className="mb-1 font-bold">{t('The officer flagged an issue after the simulated check passed.', 'ডেমো যাচাইয়ে তথ্য সামঞ্জস্যপূর্ণ ছিল। পরে কর্মকর্তা একটি সমস্যা চিহ্নিত করেছেন।')}</p>}
      <p>{check.guidance[index]}</p>
    </section>
    {fixtures && <EvidenceDocuments lang={lang} shipment={shipment} check={check} fixtures={fixtures} issue={issue} />}
    {(resubmitted || request?.resolved) && <details className="cd-surface p-4">
      <summary className="cursor-pointer font-medium text-[#276B6A]">{t('Original evidence', 'আগের প্রমাণপত্র')}</summary>
      {request && <div className="mt-3"><EvidenceDocuments lang={lang} shipment={shipment} check={check} fixtures={request.fixtures} issue={request.issue} /></div>}
    </details>}
    {shipment.agency?.evidenceHistory?.[check.id]?.map((entry, position) => <details key={position} className="cd-surface p-4">
      <summary className="cursor-pointer font-medium">{t('Earlier replacement request', 'আগের বদলি নথির অনুরোধ')} {position + 1}</summary>
      <p className="my-3 break-words">{entry.note}</p>
      <EvidenceDocuments lang={lang} shipment={shipment} check={check} fixtures={entry.fixtures} issue={entry.issue} />
    </details>)}
    <section className="cd-surface p-4 sm:p-5">
      <h3 className="text-lg">{t('Officer decision', 'কর্মকর্তার সিদ্ধান্ত')}</h3>
      {request ? <>
        <p className="mt-2 font-medium">{request.resolved ? t('Replacement accepted', 'বদলি নথি গ্রহণ করা হয়েছে')
          : t('Replacement requested', 'নথি বদলানোর অনুরোধ পাঠানো হয়েছে')} · {label(lang, documents.find((doc) => doc.id === request.documentId)?.name ?? request.documentId)}</p>
        {request.location && <p className="mt-1 break-words">{request.location}</p>}
        <p className="mt-1 break-words">{request.note}</p>
      </> : null}
      {resubmitted && !result && <p className="mt-2">{t('Run verification to review the replacement.', 'বদলি নথি পর্যালোচনা করতে তথ্য যাচাই চালান।')}</p>}
      {result?.accepted && !pending && !reviewNeeded && <p className="mt-2">{t('Accepted', 'কর্মকর্তা নিশ্চিত করেছেন')}</p>}
      {canAccept && !result?.accepted && !reviewNeeded && <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="cd-btn cd-btn-primary" onClick={accept}>
            {pending ? t('Accept replacement', 'বদলি নথি গ্রহণ করুন') : t('Confirm no issue', 'গ্রহণযোগ্য')}</button>
          {!pending && <button type="button" className="cd-btn cd-btn-secondary" onClick={() => setReviewNeeded(true)}>{t('Review needed', 'আরও পর্যালোচনা দরকার')}</button>}
        </div>}
      {displayRequestForm && <form className="mt-3 grid max-w-2xl gap-3" onSubmit={(event) => {
        event.preventDefault();
        if (!documentId || !note.trim() || (result.passes && !location.trim())) return;
        const next = { documentId, note: note.trim(), location: location.trim(), fixtures: result.fixtures, issue: !result.passes };
        const history = shipment.agency?.evidenceHistory;
        save({ ...shipment, agency: { ...shipment.agency, opened: true,
          evidenceHistory: request ? { ...history, [check.id]: [...(history?.[check.id] ?? []), request] } : history,
          evidenceRequests: { ...shipment.agency?.evidenceRequests, [check.id]: next } } });
        setReviewNeeded(false);
        setDocumentId('');
        setNote('');
        setLocation('');
      }}>
        <label className="grid gap-1">{t('Document to replace', 'যে নথিটি বদলাতে হবে')}
          <select className="cd-input w-full" required value={documentId} onChange={(event) => setDocumentId(event.target.value)}>
            <option value="">{t('Select a document', 'নথি বেছে নিন')}</option>
            {result.fields.map((field) => <option key={field.documentId} value={field.documentId}>{label(lang, documents.find((doc) => doc.id === field.documentId)?.name ?? field.documentId)}</option>)}
          </select>
        </label>
        {result.passes && <label className="grid gap-1">{t('Field or area that needs review', 'যে তথ্য বা অংশ পর্যালোচনা করতে হবে')}
          <input className="cd-input w-full" required maxLength={140} value={location} onChange={(event) => setLocation(event.target.value)} />
        </label>}
        <label className="grid gap-1">{t('Instructions for the importer', 'আমদানিকারকের জন্য নির্দেশনা')}
          <textarea className="cd-input w-full" required maxLength={500} rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="cd-btn cd-btn-primary" disabled={!documentId || !note.trim() || (result.passes && !location.trim())}>{t('Request replacement document', 'নথি বদলানোর অনুরোধ পাঠান')}</button>
          {result.passes && <button type="button" className="cd-btn cd-btn-text" onClick={() => setReviewNeeded(false)}>{t('Cancel', 'বাতিল')}</button>}
        </div>
      </form>}
    </section>
  </>;
}
