import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Minus, Plus, X } from 'lucide-react';
import { label, tr } from '../../data/catalog';
import type { Lang } from '../../types/cleardesk';
import { sampleManifestReference, type Attachment, type CollectionDocument } from './shipments';

function asset(id: string, extension: 'png' | 'pdf') {
  return new URL(`./documents/${id}.${extension}`, document.baseURI).href;
}

export function DocumentPreview({ lang, item, attachment, showSample = false, highlight }: {
  lang: Lang; item: CollectionDocument; attachment?: Attachment; showSample?: boolean;
  highlight?: { page: number; box: number[]; issue: boolean };
}) {
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(highlight?.page ?? 1);
  const viewport = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const sample = showSample || attachment?.kind === 'sample';

  function centerHighlight() {
    if (!marker.current || !viewport.current) return;
    const panel = viewport.current;
    const area = marker.current.getBoundingClientRect();
    const frame = panel.getBoundingClientRect();
    panel.scrollTop += area.top - frame.top + area.height / 2 - panel.clientHeight / 2;
    panel.scrollLeft += area.left - frame.left + area.width / 2 - panel.clientWidth / 2;
  }

  useEffect(centerHighlight, [highlight, page, zoom]);

  if (!sample) return <p className="p-4 text-[#525252]">{attachment
    ? t('Choose the sample to replace this attachment.', 'এই সংযুক্তি বদলাতে নমুনা নথিটি বেছে নিন।')
    : t('Open the upload preview to choose a document.', 'নথি বেছে নিতে আপলোডের পূর্বরূপ খুলুন।')}</p>;
  const filename = attachment?.kind === 'sample' ? attachment.fixture ?? item.id : item.id;
  const pdf = asset(filename, 'pdf');
  const pageCount = item.pageCount ?? 1;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#0f62fe]/20 px-3 py-2">
        <div className="flex items-center gap-1">
          <button type="button" className="grid size-10 place-items-center rounded-md hover:bg-[#edf5ff]" aria-label={t('Zoom out', 'ছোট করে দেখুন')}
            disabled={zoom <= 75} onClick={() => setZoom(zoom - 25)}><Minus size={17} /></button>
          <span className="cd-small min-w-12 text-center">{new Intl.NumberFormat(lang, { style: 'percent' }).format(zoom / 100)}</span>
          <button type="button" className="grid size-10 place-items-center rounded-md hover:bg-[#edf5ff]" aria-label={t('Zoom in', 'বড় করে দেখুন')}
            disabled={zoom >= 200} onClick={() => setZoom(zoom + 25)}><Plus size={17} /></button>
        </div>
        {pageCount > 1 && <div className="flex items-center gap-1">
          <button type="button" className="grid size-10 place-items-center rounded-md hover:bg-[#edf5ff]"
            aria-label={t('Previous page', 'আগের পৃষ্ঠা')} disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft size={17} /></button>
          <span className="cd-small tabular-nums">{page} / {pageCount}</span>
          <button type="button" className="grid size-10 place-items-center rounded-md hover:bg-[#edf5ff]"
            aria-label={t('Next page', 'পরের পৃষ্ঠা')} disabled={page === pageCount} onClick={() => setPage(page + 1)}><ChevronRight size={17} /></button>
        </div>}
        <div className="flex flex-wrap items-center gap-4">
          <a className="cd-small" href={pdf} target="_blank" rel="noreferrer">{t('Open file', 'ফাইল খুলুন')}</a>
          <a className="cd-small inline-flex items-center gap-1.5" href={pdf} download={`${item.id}.pdf`}>
            <Download size={16} aria-hidden="true" />{t('Download', 'ডাউনলোড করুন')}
          </a>
        </div>
      </div>
      <div ref={viewport} className="max-h-[56vh] overflow-auto bg-[#e0e0e0] p-3">
        <div className="relative mx-auto bg-white ring-1 ring-black/10" style={{ width: `${zoom}%` }}>
          <img onLoad={centerHighlight} src={asset(page === 1 ? filename : `${filename}-page-${page}`, 'png')} alt={label(lang, item.name)}
            className="block w-full" />
          {highlight && page === highlight.page && <span ref={marker} aria-hidden="true" data-evidence-highlight=""
            className={`pointer-events-none absolute border-2 ${highlight.issue ? 'border-[#a2191f] bg-red-400/20' : 'border-[#0e6027] bg-green-400/20'}`}
            style={{ left: `${highlight.box[0] * 100}%`, top: `${highlight.box[1] * 100}%`,
              width: `${highlight.box[2] * 100}%`, height: `${highlight.box[3] * 100}%` }} />}
        </div>
      </div>
      <div className="cd-small border-t border-[#0f62fe]/20 px-3 py-2.5 text-[#525252]">
        {item.fromAgentPacket ? t('Agent document · fictional details', 'এজেন্টের নথি · কাল্পনিক তথ্য') : t('Fictional sample', 'কাল্পনিক নমুনা')}
        {item.source && (
          <> · <a href={item.source[2]} target="_blank" rel="noreferrer">{t('Format reference', 'নথির বিন্যাসের উৎস')} ({item.source[lang === 'bn' ? 1 : 0]})</a></>
        )}
      </div>
    </div>
  );
}

export function AgentNote({ lang, note }: { lang: Lang; note?: string }) {
  if (!note) return null;
  return <span className="cd-band cd-small mt-2 block break-words p-3 text-[#161616]">
    <strong className="block">{tr(lang, 'C&F agent’s note', 'সিএন্ডএফ এজেন্টের নোট')}</strong>
    <span className="block whitespace-pre-wrap">{note}</span>
  </span>;
}

export function UploadPreview({ lang, item, isReplace, onClose, onChooseSample, onSaveReference, reference, note }: {
  lang: Lang; item: CollectionDocument; isReplace: boolean; note?: string; onClose: () => void; onChooseSample: () => void;
  onSaveReference: (value: string) => void; reference: string;
}) {
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const dialog = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(reference);

  useEffect(() => {
    dialog.current?.showModal();
    const element = dialog.current;
    return () => element?.close();
  }, []);

  return (
    <dialog ref={dialog} aria-labelledby="upload-title" onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="cd-surface fixed inset-0 m-auto max-h-[92dvh] w-[min(94vw,860px)] overflow-y-auto p-0 text-[#161616] backdrop:bg-[#161616]/55">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#0f62fe]/25 bg-[#ffffff] px-4 py-3 sm:px-6">
        <div>
          <p className="cd-small font-medium text-[#0f62fe]">
            {item.stage === 'reference' ? t('Carrier reference', 'পরিবহন রেফারেন্স') :
              isReplace ? t('Replace document', 'নথি বদলান') : t('Upload document', 'নথি আপলোড করুন')}
          </p>
          <h2 id="upload-title" className="text-lg">{label(lang, item.name)}</h2>
        </div>
        <button type="button" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-[#edf5ff]"
          aria-label={t('Close preview', 'পূর্বরূপ বন্ধ করুন')}><X size={23} /></button>
      </div>
      <div className="p-4 sm:p-6">
        {note && <div className="mb-4"><AgentNote lang={lang} note={note} /></div>}
        <div className="overflow-hidden rounded-lg border border-[#0f62fe]/25">
          <DocumentPreview key={item.id} lang={lang} item={item} showSample />
        </div>
        {item.stage === 'reference' && (
          <label className="mt-4 grid gap-1.5 font-medium">
            {t('Manifest reference', 'ম্যানিফেস্ট রেফারেন্স')}
            <input className="cd-input w-full" value={value} maxLength={100} onChange={(event) => setValue(event.target.value)} />
          </label>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {item.stage === 'reference' ? <>
            <button type="button" className="cd-btn cd-btn-primary" onClick={() => onSaveReference(sampleManifestReference)}>{t('Use sample reference', 'নমুনা রেফারেন্স ব্যবহার করুন')}</button>
            <button type="button" className="cd-btn cd-btn-secondary" disabled={!value.trim()} onClick={() => onSaveReference(value.trim())}>{t('Save reference', 'রেফারেন্স সংরক্ষণ করুন')}</button>
          </> : <>
            <button type="button" className="cd-btn cd-btn-primary" onClick={onChooseSample}>
              {t('Use sample document', 'নমুনা নথি ব্যবহার করুন')}
            </button>
            <button type="button" disabled className="cd-btn cd-btn-secondary blur-[0.35px]">{t('Choose my own file', 'নিজের ফাইল বেছে নিন')}</button>
          </>}
          <button type="button" disabled className="cd-btn cd-btn-secondary blur-[0.35px]">{t('I do not have it', 'নথিটি আমার কাছে নেই')}</button>
        </div>
      </div>
    </dialog>
  );
}
