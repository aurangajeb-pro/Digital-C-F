export const DEMO_PORT = 'Chattogram Port';
export const DEMO_GROUP = 'Packaged food';
export const DEMO_PRODUCT = 'Chocolate';
export const DEMO_COMPANY = 'Meghna Trading Ltd.';
export const DEMO_ORIGIN = 'Malaysia';

export interface CollectionDocument {
  id: string;
  name: string;
  issuer: string;
  purpose: [string, string];
  source?: readonly [nameEn: string, nameBn: string, url: string];
  pageCount?: number;
  fromAgentPacket?: boolean;
  stage?: 'supporting' | 'reference' | 'later';
}

const paymentDocuments: Record<Exclude<ShipmentDetails['payment'], ''>, CollectionDocument> = {
  LC: { id: 'credit', name: 'Letter of Credit', issuer: 'Bank', pageCount: 4, fromAgentPacket: true, purpose: ['Shows the bank payment terms.', 'ব্যাংকের পরিশোধের শর্ত দেখায়।'] },
  Contract: { id: 'contract', name: 'Sales or Purchase Contract', issuer: 'Importer or supplier', purpose: ['Records the agreed purchase terms.', 'ক্রয়ের সম্মত শর্ত নথিভুক্ত করে।'] },
};

const core: CollectionDocument[] = [
  { id: 'irc', name: 'Import Registration Certificate (IRC)', issuer: 'CCI&E', purpose: ['Identifies the importer’s registration.', 'আমদানিকারকের নিবন্ধন শনাক্ত করে।'] },
  { id: 'bin', name: 'VAT Registration Certificate (BIN)', issuer: 'NBR', purpose: ['Identifies the company’s VAT registration.', 'প্রতিষ্ঠানের ভ্যাট নিবন্ধন শনাক্ত করে।'], source: ['NBR', 'এনবিআর', 'https://nbr.gov.bd/uploads/rules/14.pdf#page=85'] },
  { id: 'authorization', name: 'C&F Authorization Letter', issuer: 'Importer', purpose: ['Names the agency authorized to handle the shipment.', 'চালান পরিচালনার জন্য মনোনীত এজেন্সির নাম উল্লেখ করে।'] },
  { id: 'invoice', name: 'Commercial Invoice', issuer: 'Supplier', fromAgentPacket: true, purpose: ['Shows the items, quantities and sale value.', 'পণ্য, পরিমাণ ও বিক্রয়মূল্য দেখায়।'], source: ['DHL', 'ডিএইচএল', 'https://mydhl.express.dhl/content/dam/downloads/global/en/customs-guide/express_global_customs_customer_guidelines.pdf#page=11'] },
  { id: 'packing', name: 'Packing List', issuer: 'Supplier', fromAgentPacket: true, purpose: ['Lists the packages, quantities and weights.', 'প্যাকেজ, পরিমাণ ও ওজন তালিকাভুক্ত করে।'], source: ['Amerijet', 'Amerijet', 'https://pm6api-prod.amerijet.com/api/DocumentLibrary/RetrieveWPDocument/Packing%20List'] },
  { id: 'origin', name: 'Certificate of Origin', issuer: 'Authorized issuing body', fromAgentPacket: true, purpose: ['Identifies the country of origin of the goods.', 'পণ্যের উৎপত্তি দেশ শনাক্ত করে।'], source: ['Malaysia MITI', 'মালয়েশিয়ার এমআইটিআই', 'https://www.miti.gov.my/miti/resources/Preferential%20Certificate%20of%20Origin/Non%20Preferential%20Certificate%20of%20Origin/GUIDELINES_ON_NPCO.pdf#page=15'] },
];

const transport: CollectionDocument = {
  id: 'bill-of-lading', name: 'Bill of Lading', issuer: 'Carrier',
  purpose: ['Records the sea carriage and cargo details.', 'সমুদ্র পরিবহন ও কার্গোর বিবরণ নথিভুক্ত করে।'],
  source: ['Hapag-Lloyd', 'Hapag-Lloyd', 'https://www.hapag-lloyd.com/content/dam/website/downloads/pdf/7345_BillofLading_A4.pdf#page=2'],
};
const fitness: CollectionDocument = {
  id: 'fitness', name: 'Fitness for Human Consumption Certificate', issuer: 'Origin-country authority',
  fromAgentPacket: true,
  purpose: ['Provides food fitness evidence for the product and lot.', 'পণ্য ও লটের খাদ্যোপযোগিতার প্রমাণ দেয়।'],
};
const radioactivity: CollectionDocument = {
  id: 'radioactivity', name: 'Radioactivity Test Certificate', issuer: 'Origin-country authority',
  fromAgentPacket: true,
  purpose: ['Records the laboratory test for this shipment.', 'চালানের পরীক্ষাগার পরীক্ষার বিবরণ নথিভুক্ত করে।'],
};
const wood: CollectionDocument = {
  id: 'wood-treatment', name: 'ISPM-15 treatment or marking evidence', issuer: 'Packaging supplier',
  purpose: ['Documents treatment of wooden packaging.', 'কাঠের প্যাকেজিং শোধনের প্রমাণ দেয়।'],
};
const supporting: CollectionDocument[] = [
  {
    id: 'proforma', name: 'Proforma Invoice', issuer: 'Supplier', stage: 'supporting', fromAgentPacket: true,
    purpose: ['Records the supplier’s quotation before the sale.', 'বিক্রয়ের আগে সরবরাহকারীর মূল্যপ্রস্তাব নথিভুক্ত করে।'],
  },
  {
    id: 'insurance', name: 'Insurance Cover Note or Policy', issuer: 'Insurer', stage: 'supporting', fromAgentPacket: true,
    purpose: ['Records the shipment’s cargo insurance details.', 'চালানের পণ্য বীমার বিবরণ নথিভুক্ত করে।'],
  },
];
const manifest: CollectionDocument = {
  id: 'manifest', name: 'Sea manifest (IGM) reference', issuer: 'Carrier or agent', stage: 'reference',
  purpose: ['Record the reference supplied by the carrier or agent.', 'পরিবহনকারী বা প্রতিনিধির দেওয়া রেফারেন্স লিখুন।'],
};
const bsti: CollectionDocument = {
  id: 'bsti', name: 'BSTI Clearance Certificate', issuer: 'BSTI', stage: 'later',
  purpose: ['Keep the clearance with the dossier when it is available.', 'ছাড়পত্র পাওয়া গেলে চালানের নথির সঙ্গে রাখুন।'],
  source: ['BSTI Regulations 2022', 'বিএসটিআই প্রবিধানমালা ২০২২', 'https://hub.bangladeshcustoms.gov.bd/storage/uploads/files/Bangladesh%20Standards%20and%20Testing%20Institution%20Regulations%2C%202022%20%5BBangla%5D.pdf#page=18'],
};

export interface ShipmentDetails {
  company: string;
  port: string;
  group: string;
  product: string;
  origin: string;
  payment: '' | 'LC' | 'Contract';
  woodenPackaging: boolean;
}

export type Attachment = { kind: 'sample'; fixture?: string; version?: string } | { kind: 'local'; key: string };

export interface EvidenceRequest {
  recipient?: 'importer' | 'exporter';
  documentId: string;
  note: string;
  fixtures: Record<string, string>;
  issue: boolean;
  location?: string;
  replacementVersion?: string;
  resolved?: boolean;
}

export interface ImporterShipment {
  id: string;
  details: ShipmentDetails;
  attachments: Record<string, Attachment>;
  manifestReference: string;
  status: 'draft' | 'submitted';
  submittedAt?: string;
  agency?: {
    opened?: boolean;
    targets?: Record<string, string>;
    requiredSupporting?: string[];
    requests?: Record<string, string>;
    reviews?: Record<string, { signature: string; accepted?: boolean; note?: string }>;
    evidenceRequests?: Record<string, EvidenceRequest>;
    evidenceHistory?: Record<string, EvidenceRequest[]>;
  };
}

export const shipmentStorageKey = 'digital-c-f.shipments.v1';
export const sampleManifestReference = 'DEMO-IGM-001';

export function readShipments(): ImporterShipment[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(shipmentStorageKey) ?? '[]');
    return Array.isArray(saved) ? (saved as ImporterShipment[]).map((shipment) =>
      shipment.status === 'draft'
        ? { ...shipment, details: { ...shipment.details, payment: shipment.details.payment === 'LC' ? 'LC' : '', woodenPackaging: false } }
        : shipment) : [];
  } catch {
    return [];
  }
}

export function newShipment(existing: ImporterShipment[]): ImporterShipment {
  const latest = Math.max(1000, ...existing.map((shipment) => Number(shipment.id.split('-').at(-1)) || 0));
  return {
    id: `DCF-${latest + 1}`,
    details: { company: '', port: '', group: '', product: '', origin: '', payment: '', woodenPackaging: false },
    attachments: {},
    manifestReference: '',
    status: 'draft',
  };
}

export function collectionDocuments(details: ShipmentDetails): CollectionDocument[] {
  if (details.port !== DEMO_PORT || details.group !== DEMO_GROUP || details.product !== DEMO_PRODUCT) return [];
  return [
    ...core, ...(details.payment ? [paymentDocuments[details.payment]] : []), transport, fitness,
    ...(details.origin === DEMO_ORIGIN ? [radioactivity] : []),
    ...(details.woodenPackaging ? [wood] : []),
    ...supporting, manifest, bsti,
  ];
}

export function isWalkthroughShipment(details: ShipmentDetails) {
  return details.company.trim() === DEMO_COMPANY && details.port === DEMO_PORT &&
    details.group === DEMO_GROUP && details.product === DEMO_PRODUCT &&
    details.origin === DEMO_ORIGIN && details.payment === 'LC' && !details.woodenPackaging;
}

export function collectionProgress(shipment: ImporterShipment) {
  const documents = dossierDocuments(shipment).filter((document) => !document.stage);
  const missing = documents.filter((document) => !isCollected(shipment, document));
  return { total: documents.length, count: documents.length - missing.length, missing };
}

export function dossierDocuments(shipment: ImporterShipment) {
  return collectionDocuments(shipment.details).map((document) =>
    shipment.agency?.requiredSupporting?.includes(document.id) && document.stage === 'supporting'
      ? { ...document, stage: undefined }
      : document);
}

export function isCollected(shipment: ImporterShipment, document: CollectionDocument) {
  const attachment = shipment.attachments[document.id];
  if (document.stage === 'reference') return Boolean(shipment.manifestReference);
  return attachment?.kind === 'sample' || (shipment.status === 'submitted' && !!attachment);
}
