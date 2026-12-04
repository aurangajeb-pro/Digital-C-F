import { tr } from '../../data/catalog';
import type { Lang } from '../../types/cleardesk';

export function ShipmentProgress({ lang, step }: { lang: Lang; step: string }) {
  const steps = [
    { id: 'details', title: tr(lang, 'Shipment details', 'চালানের বিবরণ') },
    { id: 'documents', title: tr(lang, 'Document collection', 'নথি সংগ্রহ') },
    { id: 'submitted', title: tr(lang, 'Submission', 'জমা') },
  ];
  if (!steps.some(({ id }) => id === step)) return null;
  const number = new Intl.NumberFormat(lang);

  return <nav className="shipment-progress cd-no-print" aria-label={tr(lang, 'Shipment preparation steps', 'চালান প্রস্তুতির ধাপ')}>
    <ol>
      {steps.map(({ id, title }, index) => <li key={id} aria-current={id === step ? 'step' : undefined}>
        <span aria-hidden="true">{number.format(index + 1)}</span>{title}
      </li>)}
    </ol>
  </nav>;
}
