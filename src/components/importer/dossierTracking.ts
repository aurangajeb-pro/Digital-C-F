import { tr } from '../../data/catalog';
import type { Lang } from '../../types/cleardesk';
import { dossierDocuments, isCollected, isWalkthroughShipment, type ImporterShipment } from './shipments';
import { declarationReadiness, replacementIsCurrent } from '../../data/reviewChecks';

const dayMs = 86_400_000;
const dateKey = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Dhaka' });

function dayNumber(date: string) {
  return Date.parse(date) / dayMs;
}

export function dossierStatus(shipment: ImporterShipment) {
  if (shipment.status === 'draft') return 'draft';
  const corrections = Object.values(shipment.agency?.evidenceRequests ?? {}).filter((request) => !request.resolved);
  if (corrections.some((request) => !replacementIsCurrent(shipment, request))) return 'action';
  if (dossierDocuments(shipment).some((doc) => shipment.agency?.requests?.[doc.id] && !isCollected(shipment, doc))) return 'action';
  if (corrections.length) return 'resubmitted';
  if (declarationReadiness(shipment).ready) return 'ready';
  return shipment.agency?.opened ? 'review' : 'submitted';
}

export function statusLabel(lang: Lang, status: ReturnType<typeof dossierStatus>) {
  const labels = {
    draft: ['Draft', 'চালান প্রস্তুত হচ্ছে'],
    submitted: ['Submitted', 'চালানের নথি জমা হয়েছে'],
    review: ['Under review', 'চালান পর্যালোচনায় আছে'],
    action: ['Action required', 'নথি জমা বাকি'],
    resubmitted: ['Resubmitted', 'সংশোধিত নথি পুনরায় জমা হয়েছে'],
    ready: ['Ready for internal declaration', 'অভ্যন্তরীণ ঘোষণার জন্য প্রস্তুত'],
  } as const;
  const [en, bn] = labels[status];
  return tr(lang, en, bn);
}

export function outstandingDocuments(shipment: ImporterShipment, now = new Date()) {
  if (shipment.status === 'draft') return [];
  const submitted = new Date(shipment.submittedAt ?? now);
  const start = dayNumber(dateKey.format(Number.isNaN(submitted.getTime()) ? now : submitted));
  const today = dayNumber(dateKey.format(now));
  return dossierDocuments(shipment).filter((doc) => doc.stage !== 'supporting' && !isCollected(shipment, doc)).map((doc) => {
    const offset = doc.stage === 'later' ? 3 : isWalkthroughShipment(shipment.details) ? 2 : 7;
    const target = shipment.agency?.targets?.[doc.id] || new Date((start + offset) * dayMs).toISOString().slice(0, 10);
    return { doc, target, days: dayNumber(target) - today, note: shipment.agency?.requests?.[doc.id] };
  });
}

export function dueLabel(lang: Lang, days: number) {
  const count = new Intl.NumberFormat(lang).format(Math.abs(days));
  if (days === 0) return tr(lang, 'Due today', 'জমার সময়সীমা আজ');
  if (days < 0) return tr(lang, `${count} day${days === -1 ? '' : 's'} overdue`, `${count} দিন আগে সময়সীমা পেরিয়েছে`);
  return tr(lang, `${count} day${days === 1 ? '' : 's'} left`, `জমার জন্য ${count} দিন বাকি`);
}
