import evidence from './documentEvidence.json';
import { collectionProgress, dossierDocuments, isCollected, isWalkthroughShipment, type ImporterShipment } from '../components/importer/shipments';

type Copy = readonly [en: string, bn: string];
type Source = readonly [documentId: string, field: string, label: Copy];

export type CheckGroup = 'verification' | 'compliance';

interface Check {
  id: string;
  group: CheckGroup;
  title: Copy;
  sources: Source[];
  requirement?: Copy;
  guidance: Copy;
}

const lot: Copy = ['Product and lot', 'পণ্য ও লট'];

export const reviewChecks: Check[] = [
  {
    id: 'quantity', group: 'verification', title: ['Invoice and packing list quantity', 'ইনভয়েস ও প্যাকিং তালিকায় পণ্যের পরিমাণ'],
    sources: [['invoice', 'Quantity', ['Quantity on invoice', 'ইনভয়েসে পরিমাণ']], ['packing', 'Quantity', ['Quantity on packing list', 'প্যাকিং তালিকায় পরিমাণ']]],
    guidance: ['Compare the unit counts for the same goods. Check whether a partial shipment or a packing update explains the difference before choosing which document to replace.',
      'একই পণ্যের এককের সংখ্যা মিলিয়ে দেখুন। কোন নথি বদলাতে হবে ঠিক করার আগে আংশিক চালান বা প্যাকিংয়ের পরিবর্তনে এই পার্থক্য হয়েছে কি না যাচাই করুন।'],
  },
  {
    id: 'weight', group: 'verification', title: ['Packing list and bill of lading gross weight', 'প্যাকিং তালিকা ও বিল অব লেডিংয়ে মোট ওজন'],
    sources: [['packing', 'Gross weight', ['Packing list gross weight', 'প্যাকিং তালিকায় মোট ওজন']], ['bill-of-lading', 'Gross weight', ['Bill of lading gross weight', 'বিল অব লেডিংয়ে মোট ওজন']]],
    guidance: ['Check that both weights use the same unit and include the same packaging. Ask the supplier or carrier to confirm the shipped gross weight.',
      'দুই নথিতে একই একক ও একই প্যাকেজিং ধরা হয়েছে কি না দেখুন। সরবরাহকারী বা পরিবহনকারীর কাছ থেকে চালানের মোট ওজন নিশ্চিত করুন।'],
  },
  {
    id: 'identity', group: 'verification', title: ['Importer name on invoice and BIN', 'ইনভয়েস ও বিআইএনে আমদানিকারকের নাম'],
    sources: [['invoice', 'Importer', ['Invoice importer', 'ইনভয়েসে আমদানিকারক']], ['bin', 'Name of registered entity', ['BIN registered entity', 'বিআইএনে নিবন্ধিত প্রতিষ্ঠান']]],
    guidance: ['Confirm that both names refer to the registered importer. If the name matches but another detail needs attention, state precisely which field or area to review.',
      'দুই নথির নাম একই নিবন্ধিত আমদানিকারকের কি না নিশ্চিত করুন। নাম মিললেও অন্য তথ্যে সমস্যা থাকলে কোন অংশ দেখতে হবে তা লিখুন।'],
  },
  {
    id: 'fitness', group: 'compliance', title: ['Food fitness attestation', 'খাদ্যোপযোগিতার প্রত্যয়ন'],
    sources: [['fitness', 'Product / batch attestation', ['Batch attestation', 'লটের প্রত্যয়ন']]],
    requirement: ['Demo criterion: the certificate identifies the attestation for the shipment lot DEMO-CH-2611.',
      'ডেমোর মানদণ্ড: সনদে চালানের DEMO-CH-2611 লটের প্রত্যয়ন উল্লেখ আছে।'],
    guidance: ['The product line names the lot, but the separate attestation field must cover it as well. Check that the issuer ties the statement to the lot in this shipment.',
      'পণ্যের বিবরণে লটটি আছে। প্রত্যয়নের অংশেও এই চালানের লটটি উল্লেখ করেছেন কি না, তা সনদ প্রদানকারীর কাছে নিশ্চিত করুন।'],
  },
  {
    id: 'radioactivity', group: 'compliance', title: ['Radioactivity certificate lot reference', 'তেজস্ক্রিয়তা সনদে লটের তথ্য'],
    sources: [['radioactivity', 'Product', lot]],
    requirement: ['Demo criterion: the certificate names the shipment lot DEMO-CH-2611.',
      'ডেমোর মানদণ্ড: সনদে চালানের DEMO-CH-2611 লটটি উল্লেখ আছে।'],
    guidance: ['Confirm the product and lot against the dossier. This check covers the lot reference shown in the certificate.',
      'চালানের নথির সঙ্গে সনদে উল্লেখ করা পণ্য ও লট মিলিয়ে দেখুন।'],
  },
];

export function fixtureEvidence(filename: string, field: string) {
  return evidence.find((item) => item.filename === filename)?.evidence.find((entry) => entry.field === field);
}

export function checkEvidence(check: Check, fixtures: Record<string, string>) {
  return check.sources.flatMap(([documentId, field, label]) => {
    const filename = fixtures[documentId];
    const entry = fixtureEvidence(filename, field);
    return entry ? [{ ...entry, documentId, filename, label }] : [];
  });
}

export function evaluateCheck(shipment: ImporterShipment, check: Check) {
  const fixtures: Record<string, string> = {};
  const revisions: string[] = [];
  for (const [id] of check.sources) {
    const attachment = shipment.attachments[id];
    if (attachment?.kind !== 'sample') return;
    fixtures[id] = attachment.fixture ?? id;
    revisions.push(attachment.version ?? 'original');
  }
  const fields = checkEvidence(check, fixtures);
  if (fields.length !== check.sources.length) return;
  const signature = JSON.stringify([fixtures, revisions]);
  const first = fields[0].value;
  const passes = check.group === 'verification' ? first === fields[1]?.value
    : check.id === 'fitness' ? first === 'Attestation recorded for lot DEMO-CH-2611' : first.endsWith(' / lot DEMO-CH-2611');
  return { fields, signature, passes, fixtures };
}

export function runDossierChecks(shipment: ImporterShipment): ImporterShipment {
  if (!isWalkthroughShipment(shipment.details)) return shipment;
  const reviews = Object.fromEntries(reviewChecks.flatMap((check) => {
    const result = evaluateCheck(shipment, check);
    if (!result) return [];
    const prior = shipment.agency?.reviews?.[check.id];
    return [[check.id, prior?.signature === result.signature ? prior : { signature: result.signature }]];
  }));
  return { ...shipment, agency: { ...shipment.agency, opened: true, reviews } };
}

export function replacementFixtures(documentId: string) {
  return evidence.filter((item) => item.id === documentId).map((item) => item.filename);
}

export function replacementIsCurrent(shipment: ImporterShipment, request: { documentId: string; replacementVersion?: string }) {
  const attachment = shipment.attachments[request.documentId];
  return !!request.replacementVersion && attachment?.kind === 'sample' && attachment.version === request.replacementVersion;
}

export function declarationReadiness(shipment: ImporterShipment) {
  const supported = shipment.status === 'submitted' && isWalkthroughShipment(shipment.details);
  const { missing } = collectionProgress(shipment);
  const requests = dossierDocuments(shipment).filter((doc) => shipment.agency?.requests?.[doc.id] && !isCollected(shipment, doc));
  const corrections = Object.values(shipment.agency?.evidenceRequests ?? {}).filter((request) => !request.resolved);
  const checks = reviewChecks.map((check) => {
    const result = evaluateCheck(shipment, check);
    const review = shipment.agency?.reviews?.[check.id];
    const evaluated = result && review?.signature === result.signature ? result : undefined;
    const accepted = Boolean(evaluated?.passes && review?.accepted);
    return { check, evaluated, accepted, note: evaluated ? review?.note : undefined };
  });
  const ready = supported && !missing.length && !requests.length && !corrections.length && checks.every((check) => check.accepted);
  return { supported, ready, missing, requests, corrections, checks };
}
