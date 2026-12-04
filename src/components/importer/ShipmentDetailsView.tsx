import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { groups, label, originCountries, ports, products, tr } from '../../data/catalog';
import type { Lang } from '../../types/cleardesk';
import { DEMO_COMPANY, DEMO_GROUP, DEMO_ORIGIN, DEMO_PORT, DEMO_PRODUCT, isWalkthroughShipment, type ShipmentDetails } from './shipments';

type Option = { value: string; text: string; disabled?: boolean; demo?: boolean };

function CataloguePicker({ lang, title, example, value, options, required, onChange }: {
  lang: Lang; title: string; example: string; value: string; options: Option[]; required?: boolean;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const listbox = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const enabled = options.filter((option) => !option.disabled);
  const current = enabled[active];
  const selected = options.find((option) => option.value === value && !option.disabled);
  const placeholder = tr(lang, `e.g. ${example}`, `যেমন: ${example}`);

  useEffect(() => {
    if (!open) return;
    listbox.current?.focus({ preventScroll: true });
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  function openOptions() {
    setActive(Math.max(0, enabled.findIndex((option) => option.value === value)));
    setOpen(true);
  }

  function select(option: Option) {
    if (option.disabled) return;
    onChange(option.value);
    setOpen(false);
    trigger.current?.focus();
  }

  return (
    <div className="relative min-w-0" ref={root}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <span className="mb-1.5 block font-medium" id={`${id}-label`}>
        {title}{required && <span className="ml-1 text-[#a2191f]" aria-hidden="true">*</span>}
      </span>
      <button ref={trigger} type="button" className="cd-input flex w-full items-center justify-between gap-3 text-left"
        aria-labelledby={`${id}-label ${id}-value`} aria-expanded={open} aria-haspopup="listbox"
        aria-controls={open ? `${id}-options` : undefined}
        onClick={() => open ? setOpen(false) : openOptions()}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            openOptions();
          }
        }}>
        <span id={`${id}-value`} className={selected ? undefined : 'text-[#161616]/65'}>{selected?.text ?? placeholder}</span>
        <ChevronDown size={18} className="shrink-0" aria-hidden="true" />
      </button>
      {open && <div className="cd-surface absolute inset-x-0 top-full z-30 mt-1 p-2 shadow-lg">
        <div ref={listbox} tabIndex={-1} role="listbox" aria-labelledby={`${id}-label`} id={`${id}-options`}
            aria-required={required}
            aria-activedescendant={current ? `${id}-option-${options.indexOf(current)}` : undefined}
            className="max-h-60 overflow-auto rounded-md"
            onKeyDown={(event) => {
              if (event.key === 'Escape') { event.preventDefault(); setOpen(false); trigger.current?.focus(); }
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                const next = Math.max(0, Math.min(enabled.length - 1, active + (event.key === 'ArrowDown' ? 1 : -1)));
                setActive(next);
                if (enabled[next]) document.getElementById(`${id}-option-${options.indexOf(enabled[next])}`)?.scrollIntoView({ block: 'nearest' });
              }
              if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (current) select(current); }
            }}>
          {options.map((option, index) => (
            <div key={option.value} id={`${id}-option-${index}`} role="option" aria-disabled={option.disabled || undefined}
              aria-selected={selected?.value === option.value}
              className={`flex items-center justify-between gap-3 rounded-md px-2.5 py-2 ${option.disabled ? 'opacity-45 select-none' : 'cursor-pointer hover:bg-[#edf5ff]'} ${option === current ? 'bg-[#edf5ff]' : ''}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={option.disabled ? undefined : () => select(option)}>
              <span className={option.disabled ? 'blur-[0.35px]' : ''}>{option.text}</span>
              {option.demo && <span className="cd-small shrink-0 font-medium text-[#0f62fe]">{tr(lang, 'Demo', 'নমুনা')}</span>}
            </div>
          ))}
        </div>
      </div>}
    </div>
  );
}

export function ShipmentDetailsView({ lang, details, onChange, onContinue }: {
  lang: Lang; details: ShipmentDetails; onChange: (details: ShipmentDetails) => boolean; onContinue: () => void;
}) {
  const [attempted, setAttempted] = useState(false);
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const option = (value: string, enabled = true, demo = false): Option => ({
    value, text: value === 'Other category' || value === 'Other product' ? t('Other', 'অন্যান্য') : label(lang, value),
    disabled: !enabled, demo,
  });
  const errors = [
    details.company.trim() !== DEMO_COMPANY && t('Choose the importing company.', 'আমদানিকারক প্রতিষ্ঠান বেছে নিন।'),
    details.port !== DEMO_PORT && t('Choose Chattogram Port.', 'চট্টগ্রাম বন্দর বেছে নিন।'),
    (details.group !== DEMO_GROUP || details.product !== DEMO_PRODUCT) && t('Choose Packaged food and Chocolate.', 'প্যাকেটজাত খাদ্য ও চকলেট বেছে নিন।'),
    details.origin !== DEMO_ORIGIN && t('Choose Malaysia as the country of origin.', 'উৎপত্তি দেশ হিসেবে মালয়েশিয়া বেছে নিন।'),
    (details.payment !== 'LC' || details.woodenPackaging) && t('Use letter of credit without wooden packaging.', 'কাঠের প্যাকেজিং ছাড়া ঋণপত্র ব্যবহার করুন।'),
  ].filter(Boolean);

  return (
    <>
      <h1>{t('Shipment details', 'চালানের বিবরণ')}</h1>
      <form className="cd-surface mt-7 p-5 sm:p-8" noValidate onSubmit={(event) => {
        event.preventDefault();
        setAttempted(true);
        if (isWalkthroughShipment(details)) onContinue();
      }}>
        <div className="grid gap-5 md:grid-cols-2">
          <CataloguePicker lang={lang} title={t('Importing company', 'আমদানিকারক প্রতিষ্ঠান')} example={DEMO_COMPANY}
            required value={details.company} options={[{ text: DEMO_COMPANY, value: DEMO_COMPANY }]}
            onChange={(company) => onChange({ ...details, company })} />
          <CataloguePicker lang={lang} title={t('Port of entry', 'প্রবেশ বন্দর')} example={label(lang, DEMO_PORT)} required value={details.port}
            options={ports.map((port) => option(port.name, port.name === DEMO_PORT, port.name === DEMO_PORT))}
            onChange={(port) => onChange({ ...details, port })} />
          <CataloguePicker lang={lang} title={t('Product group', 'পণ্যের শ্রেণি')} example={label(lang, DEMO_GROUP)} value={details.group}
            options={groups.map((group) => option(group, group === DEMO_GROUP))}
            onChange={(group) => onChange({ ...details, group, product: group === details.group ? details.product : '' })} />
          <CataloguePicker lang={lang} title={t('Product', 'পণ্য')} example={label(lang, DEMO_PRODUCT)} value={details.product}
            options={[...products.map((product) => option(product.name, details.group === DEMO_GROUP && product.name === DEMO_PRODUCT, product.name === DEMO_PRODUCT)), option('Other product', false)]}
            onChange={(product) => onChange({ ...details, product })} />
          <CataloguePicker lang={lang} title={t('Country of origin', 'উৎপত্তি দেশ')} example={label(lang, DEMO_ORIGIN)} value={details.origin}
            options={originCountries.map((country) => option(country, country === DEMO_ORIGIN))}
            onChange={(origin) => onChange({ ...details, origin })} />
          <CataloguePicker lang={lang} title={t('Payment method', 'পরিশোধ পদ্ধতি')}
            example={t('Letter of credit (LC)', 'ঋণপত্র (LC)')} value={details.payment}
            options={[
              { value: 'LC', text: t('Letter of credit (LC)', 'ঋণপত্র (LC)') },
              { value: 'Contract', text: t('Sales or purchase contract', 'ক্রয়-বিক্রয় চুক্তি'), disabled: true },
            ]} onChange={() => onChange({ ...details, payment: 'LC' })} />
        </div>
        <label className="mt-5 flex items-center gap-3 opacity-45">
          <input type="checkbox" className="size-5 accent-[#0f62fe]" checked={false} disabled />
          {t('Shipment includes wooden packaging', 'চালানে কাঠের প্যাকেজিং আছে')}
        </label>
        {attempted && !!errors.length && <ul role="alert" className="mt-5 list-disc space-y-1 pl-5 text-[#a2191f]">
          {errors.map((error) => typeof error === 'string' && <li key={error}>{error}</li>)}
        </ul>}
        <div className="mt-7 flex justify-end">
          <button type="submit" className="cd-btn cd-btn-primary">
            {t('Continue to documents', 'নথিতে এগিয়ে যান')} <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </form>
    </>
  );
}
