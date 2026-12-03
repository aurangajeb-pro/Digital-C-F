import type { DocumentDef, Lang, PortDef, ProductDef } from '../types/cleardesk';

export const CUSTOMS_SOURCE_URL =
  'https://hub.bangladeshcustoms.gov.bd/hs-code/details/description/general-documents';

export const OTHER_GROUP = 'Other category';
export const OTHER_PRODUCT = 'Other product';

const D = (
  name: string,
  by: string,
  stage: DocumentDef['stage'] = 'collect',
  condition = '',
  url = CUSTOMS_SOURCE_URL,
): DocumentDef => ({ name, by, stage, condition, url });

export const ports: PortDef[] = [
  {
    name: 'Chattogram Port',
    mode: 'Sea',
    doc: 'Bill of Lading',
    ref: 'Sea manifest (IGM) reference',
    live: true,
  },
  {
    name: 'Hazrat Shahjalal International Airport (Dhaka)',
    mode: 'Air',
    doc: 'Air Waybill',
    ref: 'Air cargo manifest reference',
  },
  {
    name: 'Benapole Land Port',
    mode: 'Road',
    doc: 'Truck Receipt',
    ref: 'Land cargo manifest reference',
  },
];

export const originCountries: string[] = [
  'Malaysia',
  'China',
  'India',
  'Australia',
  'Singapore',
  'United Arab Emirates',
  'Germany',
  'Japan',
  'Vietnam',
  'Indonesia',
];

export const products: ProductDef[] = [
  {
    group: 'Industrial machinery',
    name: 'Industrial pumps',
    hs: '8413 (heading)',
    extra: [
      D(
        'Technical specification sheet',
        'Manufacturer',
        'optional',
        'Useful classification evidence; not universally mandatory',
      ),
    ],
    unverified: true,
  },
  {
    group: 'Industrial machinery',
    name: 'Electric motors',
    hs: '8501 (heading)',
    extra: [
      D(
        'Manufacturer specification',
        'Manufacturer',
        'optional',
        'Useful classification evidence',
      ),
    ],
    unverified: true,
  },
  {
    group: 'Machinery spare parts',
    name: 'Textile machinery parts',
    hs: '8448 (heading)',
    extra: [
      D(
        'Manufacturer catalogue',
        'Manufacturer',
        'optional',
        'Useful classification evidence',
      ),
    ],
    unverified: true,
  },
  {
    group: 'Packaged food',
    name: 'Chocolate',
    hs: '18069000',
    extra: [
      D('Fitness for Human Consumption Certificate', 'Origin-country authority'),
      D(
        'Radioactivity Test Certificate',
        'Origin-country authority',
        'collect',
        'Check origin-dependent alternatives',
      ),
      D('BSTI Clearance Certificate', 'BSTI', 'later'),
      D('BAEC radiation certificate', 'BAEC', 'later', 'Where applicable'),
      D('Germ-Free Certificate', 'Origin-country authority', 'optional', 'Origin-dependent'),
    ],
  },
  {
    group: 'Packaged food',
    name: 'Sweet biscuits',
    hs: '19053100',
    extra: [
      D(
        'Food safety certificate',
        'Origin-country authority',
        'optional',
        'Exact requirement pending verification',
      ),
      D('BSTI clearance', 'BSTI', 'later', 'Verify applicability'),
    ],
    unverified: true,
  },
  {
    group: 'Dairy & baby food',
    name: 'Milk powder',
    hs: '04022110',
    extra: [
      D('Fitness for Human Consumption Certificate', 'Origin-country authority'),
      D('Melamine, hormone & heavy-metal safety certification', 'Origin-country authority'),
      D(
        'Radioactivity Test Certificate',
        'Origin-country authority',
        'collect',
        'Check origin-dependent alternatives',
      ),
      D('BSTI Clearance Certificate', 'BSTI', 'later'),
      D('BAEC radiation certificate', 'BAEC', 'later', 'Where applicable'),
      D('DAM importer licence', 'Department of Agricultural Marketing', 'optional', 'Where applicable'),
      D('IPHN registration', 'IPHN', 'optional', 'For applicable children’s milk products'),
    ],
  },
  {
    group: 'Dairy & baby food',
    name: 'Infant formula',
    hs: '19011000',
    extra: [
      D('IPHN registration', 'IPHN', 'collect', 'Applicable children’s milk products'),
      D(
        'Radioactivity Test Certificate',
        'Origin-country authority',
        'collect',
        'Check origin-dependent alternatives',
      ),
      D(
        'Human Consumption and Germ-Free Certificate',
        'Origin-country authority',
        'optional',
        'Origin-dependent',
      ),
      D('BSTI Clearance Certificate', 'BSTI', 'later'),
      D('BAEC radiation certificate', 'BAEC', 'later', 'Where applicable'),
    ],
  },
  {
    group: 'Fresh fruits',
    name: 'Fresh apples',
    hs: '08081090',
    extra: [
      D('Plant Import Permit', 'DAE Plant Quarantine Wing'),
      D('Phytosanitary Certificate', 'Origin-country plant authority'),
      D('DAM importer licence', 'Department of Agricultural Marketing'),
      D('Prior notification evidence', 'Importer', 'collect', 'Before arrival; verify current deadline'),
      D(
        'Plant Quarantine Release Order',
        'DAE Plant Quarantine Wing',
        'later',
        'After declaration submission',
      ),
    ],
  },
  {
    group: 'Garment accessories',
    name: 'Zippers',
    hs: '9607 (heading)',
    extra: [D('Bond Licence', 'Customs', 'optional', 'For applicable bonded imports')],
    unverified: true,
  },
  {
    group: 'Garment accessories',
    name: 'Buttons',
    hs: '9606 (heading)',
    extra: [D('Bond Licence', 'Customs', 'optional', 'For applicable bonded imports')],
    unverified: true,
  },
];

products.forEach((p) =>
  p.extra.forEach((d) => {
    d.url = p.unverified
      ? CUSTOMS_SOURCE_URL
      : `https://hub.bangladeshcustoms.gov.bd/operative-tariff/details/${p.hs}/import`;
  }),
);

export const groups: string[] = [...new Set(products.map((p) => p.group)), OTHER_GROUP];

export const commonDocs: DocumentDef[] = [
  D('Import Registration Certificate (IRC)', 'CCI&E', 'collect', 'Where required'),
  D('VAT Registration Certificate (BIN)', 'NBR'),
  D('C&F Authorization Letter', 'Importer'),
  D('Proforma Invoice', 'Supplier', 'optional', 'Check payment and transaction terms'),
  D('Commercial Invoice', 'Supplier'),
  D('Packing List', 'Supplier'),
  D('Detailed Packing List', 'Supplier', 'optional', 'Where applicable'),
  D('Certificate of Origin', 'Authorized issuing body'),
  D('Insurance Cover Note or Policy', 'Insurer', 'optional', 'Where applicable'),
  D('Value Declaration Form', 'Importer', 'optional', 'Where applicable'),
];

export const bnNames: Record<string, string> = {
  'Other category': 'অতিরিক্ত',
  'Other product': 'অতিরিক্ত',
  'Chattogram Port': 'চট্টগ্রাম বন্দর',
  'Hazrat Shahjalal International Airport (Dhaka)': 'হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর (ঢাকা)',
  'Benapole Land Port': 'বেনাপোল স্থলবন্দর',
  Sea: 'সমুদ্রপথ',
  Air: 'আকাশপথ',
  Road: 'সড়কপথ',
  'Industrial machinery': 'শিল্পযন্ত্র',
  'Machinery spare parts': 'যন্ত্রাংশ',
  'Packaged food': 'প্যাকেটজাত খাদ্য',
  'Dairy & baby food': 'দুগ্ধ ও শিশুখাদ্য',
  'Fresh fruits': 'তাজা ফল',
  'Garment accessories': 'পোশাকের উপকরণ',
  'Industrial pumps': 'শিল্প পাম্প',
  'Electric motors': 'বৈদ্যুতিক মোটর',
  'Textile machinery parts': 'বস্ত্রযন্ত্রের যন্ত্রাংশ',
  Chocolate: 'চকলেট',
  'Sweet biscuits': 'মিষ্টি বিস্কুট',
  'Milk powder': 'গুঁড়া দুধ',
  'Infant formula': 'শিশুখাদ্য ফর্মুলা',
  'Fresh apples': 'তাজা আপেল',
  Zippers: 'জিপার',
  Buttons: 'বোতাম',
  Malaysia: 'মালয়েশিয়া',
  China: 'চীন',
  India: 'ভারত',
  Australia: 'অস্ট্রেলিয়া',
  Singapore: 'সিঙ্গাপুর',
  'United Arab Emirates': 'সংযুক্ত আরব আমিরাত',
  Germany: 'জার্মানি',
  Japan: 'জাপান',
  Vietnam: 'ভিয়েতনাম',
  Indonesia: 'ইন্দোনেশিয়া',
  'CCI&E': 'সিসিআই অ্যান্ড ই',
  NBR: 'এনবিআর',
  BSTI: 'বিএসটিআই',
  BAEC: 'বিএইসি',
  IPHN: 'আইপিএইচএন',
  LC: 'এলসি',
  'Letter of Credit': 'ঋণপত্র (LC)',
  'Sales or Purchase Contract': 'ক্রয়-বিক্রয় চুক্তি',
  'Import Registration Certificate (IRC)': 'আমদানি নিবন্ধন সনদ (IRC)',
  'VAT Registration Certificate (BIN)': 'ভ্যাট নিবন্ধন সনদ (BIN)',
  'C&F Authorization Letter': 'সিএন্ডএফ অনুমতিপত্র',
  'Proforma Invoice': 'প্রাথমিক চালান',
  'Commercial Invoice': 'বাণিজ্যিক চালান',
  'Packing List': 'প্যাকিং তালিকা',
  'Detailed Packing List': 'বিস্তারিত প্যাকিং তালিকা',
  'Certificate of Origin': 'উৎপত্তি সনদ',
  'Insurance Cover Note or Policy': 'বীমা সনদ বা পলিসি',
  'Value Declaration Form': 'মূল্য ঘোষণাপত্র',
  'Bill of Lading': 'জাহাজের পরিবহন দলিল (B/L)',
  'Air Waybill': 'বিমান পরিবহন দলিল (AWB)',
  'Truck Receipt': 'ট্রাক রসিদ',
  'Sea manifest (IGM) reference': 'সমুদ্র কার্গো ম্যানিফেস্ট (IGM) রেফারেন্স',
  'Air cargo manifest reference': 'বিমান কার্গো ম্যানিফেস্ট রেফারেন্স',
  'Land cargo manifest reference': 'স্থল কার্গো ম্যানিফেস্ট রেফারেন্স',
  'ISPM-15 treatment or marking evidence': 'ISPM-15 কাঠ শোধনের প্রমাণ',
  'Technical specification sheet': 'কারিগরি বিবরণী',
  'Manufacturer specification': 'প্রস্তুতকারকের বিবরণী',
  'Manufacturer catalogue': 'প্রস্তুতকারকের ক্যাটালগ',
  'Fitness for Human Consumption Certificate': 'মানবভোগের উপযোগিতা সনদ',
  'Radioactivity Test Certificate': 'তেজস্ক্রিয়তা পরীক্ষার সনদ',
  'BSTI Clearance Certificate': 'বিএসটিআই ছাড়পত্র',
  'BAEC radiation certificate': 'বিএইসি তেজস্ক্রিয়তা সনদ',
  'Germ-Free Certificate': 'জীবাণুমুক্ত সনদ',
  'Food safety certificate': 'খাদ্য নিরাপত্তা সনদ',
  'BSTI clearance': 'বিএসটিআই ছাড়পত্র',
  'Melamine, hormone & heavy-metal safety certification': 'মেলামাইন, হরমোন ও ভারী ধাতু নিরাপত্তা সনদ',
  'DAM importer licence': 'কৃষি বিপণন অধিদপ্তরের আমদানিকারক লাইসেন্স',
  'IPHN registration': 'আইপিএইচএন নিবন্ধন',
  'Human Consumption and Germ-Free Certificate': 'ভোগের উপযোগিতা ও জীবাণুমুক্ত সনদ',
  'Plant Import Permit': 'উদ্ভিদ আমদানি অনুমতিপত্র',
  'Phytosanitary Certificate': 'উদ্ভিদ স্বাস্থ্য সনদ',
  'Prior notification evidence': 'আগাম অবহিতকরণের প্রমাণ',
  'Plant Quarantine Release Order': 'উদ্ভিদ সংগনিরোধ ছাড়পত্র',
  'Bond Licence': 'বন্ড লাইসেন্স',
  Manufacturer: 'প্রস্তুতকারক',
  Supplier: 'সরবরাহকারী',
  Importer: 'আমদানিকারক',
  'Authorized issuing body': 'অনুমোদিত সনদদাতা',
  Insurer: 'বীমা প্রতিষ্ঠান',
  Bank: 'ব্যাংক',
  'Importer or supplier': 'আমদানিকারক বা সরবরাহকারী',
  Carrier: 'পরিবহনকারী',
  'Carrier or agent': 'পরিবহনকারী বা প্রতিনিধি',
  'Packaging supplier': 'প্যাকেজিং সরবরাহকারী',
  'Origin-country authority': 'উৎপত্তি দেশের কর্তৃপক্ষ',
  'Department of Agricultural Marketing': 'কৃষি বিপণন অধিদপ্তর',
  'DAE Plant Quarantine Wing': 'কৃষি সম্প্রসারণ অধিদপ্তরের উদ্ভিদ সংগনিরোধ শাখা',
  'Origin-country plant authority': 'উৎপত্তি দেশের উদ্ভিদ কর্তৃপক্ষ',
  Customs: 'কাস্টমস',
  Draft: 'খসড়া',
  Submitted: 'জমা দেওয়া হয়েছে',
  'Under review': 'যাচাই চলছে',
  'Action required': 'সংশোধন প্রয়োজন',
  Resubmitted: 'পুনরায় জমা দেওয়া হয়েছে',
  'Ready for declaration': 'ঘোষণা দাখিলের জন্য প্রস্তুত',
  'Internal review recorded': 'অভ্যন্তরীণ পর্যালোচনা নথিভুক্ত',
  Contract: 'চুক্তি',
  Quantity: 'পরিমাণ',
  'Gross weight': 'মোট ওজন',
  'Importer name': 'আমদানিকারকের নাম',
  'Expiry date': 'মেয়াদ শেষের তারিখ',
  'Certificate product': 'সনদে পণ্যের নাম',
  'Document identity': 'নথির পরিচয়',
  'Page 1 · Item 01': 'পৃষ্ঠা ১ · পণ্য ০১',
  'Page 1 · Weight summary': 'পৃষ্ঠা ১ · ওজনের সারাংশ',
  'Page 1 · Party details': 'পৃষ্ঠা ১ · পক্ষের বিবরণ',
  'Page 1 · Certificate details': 'পৃষ্ঠা ১ · সনদের বিবরণ',
  'Meghna Trading Ltd.': 'মেঘনা ট্রেডিং লিমিটেড',
  '500 units': '৫০০ ইউনিট',
  '480 units': '৪৮০ ইউনিট',
  '1,200 kg': '১,২০০ কেজি',
  '1,320 kg': '১,৩২০ কেজি',
  '20 units': '২০ ইউনিট',
  '120 kg': '১২০ কেজি',
  '01 Nov 2026': '১ নভেম্বর ২০২৬',
  '25 Nov 2026': '২৫ নভেম্বর ২০২৬',
  '01 Nov 2027': '১ নভেম্বর ২০২৭',
  'Not assigned': 'নির্ধারিত নয়',
  'Resolve mismatch first': 'আগে অমিল সমাধান করুন',
  'Not verified': 'যাচাই করা হয়নি',
  'Not entered': 'লেখা হয়নি',
};

export const tr = (lang: Lang | '', en: string, bn: string): string =>
  lang === 'bn' ? bn : en;

export const label = (lang: Lang | '', value: string): string =>
  lang === 'bn' ? bnNames[value] || value : value;

const bnDigitsMap: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

const enToBnDigitsMap: Record<string, string> = {
  '0': '০',
  '1': '১',
  '2': '২',
  '3': '৩',
  '4': '৪',
  '5': '৫',
  '6': '৬',
  '7': '৭',
  '8': '৮',
  '9': '৯',
};

export const normalizeBanglaDigits = (input: string): string =>
  input.replace(/[০-৯]/g, (d) => bnDigitsMap[d] ?? d);

export const localizeNum = (lang: Lang | '', num: number | string): string => {
  const s = String(num);
  if (lang !== 'bn') return s;
  return s.replace(/[0-9]/g, (d) => enToBnDigitsMap[d] ?? d);
};
