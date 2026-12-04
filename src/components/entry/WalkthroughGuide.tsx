import { tr } from '../../data/catalog';
import type { Lang } from '../../types/cleardesk';

export function WalkthroughGuide({ lang }: { lang: Lang }) {
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const steps = [
    t('Sign in as the importer. Start a shipment for Meghna Trading Ltd. Select Chattogram Port, Packaged food, Chocolate, Malaysia, and letter of credit.',
      'আমদানিকারক হিসেবে লগইন করুন। Meghna Trading Ltd. এর চালান খুলুন। চট্টগ্রাম বন্দর, প্যাকেটজাত খাদ্য, চকলেট, মালয়েশিয়া ও ঋণপত্র বেছে নিন।'),
    t('Preview and attach the sample invoice, packing list and bill of lading. Submit the dossier, then sign in as C&F.',
      'নমুনা ইনভয়েস, প্যাকিং তালিকা ও বিল অব লেডিং দেখে সংযুক্ত করুন। চালান জমা দিয়ে সিএন্ডএফ হিসেবে লগইন করুন।'),
    t('Open the dossier and run verification. Review the highlighted quantity discrepancy and send a replacement request for the packing list.',
      'চালান খুলে তথ্য যাচাই চালান। হাইলাইট করা পরিমাণের অসামঞ্জস্য দেখে প্যাকিং তালিকা বদলানোর অনুরোধ পাঠান।'),
    t('Open the internal report to see the quantity issue as unresolved. Return as the importer and submit the quantity-only packing list. As C&F, run verification again and accept the replacement. Reopen the report to see the quantity issue marked Resolved.',
      'অভ্যন্তরীণ প্রতিবেদন খুলে দেখুন যে পরিমাণের সমস্যাটি অমীমাংসিত। আমদানিকারক হিসেবে ফিরে শুধু পরিমাণ সংশোধন করা প্যাকিং তালিকা জমা দিন। সিএন্ডএফ হিসেবে আবার যাচাই চালিয়ে বদলি নথি গ্রহণ করুন। প্রতিবেদন আবার খুললে পরিমাণের সমস্যাটি সমাধান হয়েছে বলে দেখাবে।'),
    t('Open the declaration preview or print the internal report. The report shows missing documents, review decisions and later deadlines.',
      'ঘোষণার প্রিভিউ খুলুন অথবা অভ্যন্তরীণ প্রতিবেদন প্রিন্ট করুন। প্রতিবেদনে বাকি নথি, পর্যালোচনার সিদ্ধান্ত ও পরবর্তী সময়সীমা দেখানো হয়।'),
  ];
  return <article className="mx-auto max-w-[820px] space-y-5 px-4 py-6 sm:px-6">
    <h1>{t('Walkthrough guide', 'ব্যবহার নির্দেশিকা')}</h1>
    <section className="cd-surface p-4 sm:p-5">
      <h2 className="text-xl">{t('Demo credentials', 'নমুনা লগইন তথ্য')}</h2>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><dt className="font-bold">{t('Importer', 'আমদানিকারক')}</dt><dd className="break-all">importer@demo.test · Importer123</dd></div>
        <div><dt className="font-bold">{t('C&F agency', 'সিএন্ডএফ এজেন্সি')}</dt><dd className="break-all">cnf@demo.test · Agent123</dd></div>
      </dl>
    </section>
    <section className="cd-surface p-4 sm:p-5">
      <h2 className="text-xl">{t('Chocolate shipment walkthrough', 'চকলেট চালানের কার্যপ্রবাহ')}</h2>
      <ol className="mt-3 list-decimal space-y-3 pl-6">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
    </section>
    <p>{t('The walkthrough uses prepared samples and simulated checks. Keep both roles in the same browser session to work on the same dossier.',
      'এই কার্যপ্রবাহে প্রস্তুত নমুনা ও সিমুলেটেড যাচাই ব্যবহার করা হয়। একই চালানে কাজ করতে দুই ভূমিকায় একই ব্রাউজার সেশন ব্যবহার করুন।')}</p>
  </article>;
}
