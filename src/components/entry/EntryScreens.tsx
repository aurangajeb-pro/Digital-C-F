import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  ClipboardList,
  PackageCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { Lang, Role } from '../../types/cleardesk';
import { tr } from '../../data/catalog';

export function LanguageScreen({
  onSelectLang,
}: {
  onSelectLang: (l: Lang) => void;
}) {
  return (
    <div className="mx-auto max-w-[680px] px-6 py-16 md:py-24">
      <div className="cd-surface p-8 md:p-10">
        <h1>স্বাগতম</h1>
        <p className="mt-3 cd-lead text-[#4A5958]">
          আপনি কোন ভাষায় অ্যাপটি ব্যবহার করতে চান?
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onSelectLang('bn')}
            className="group flex min-h-[144px] flex-col justify-between rounded-[8px] border-2 border-[#276B6A] bg-[#FFF8E8] p-6 text-left transition-colors duration-150 hover:bg-[#DDEEEC]"
          >
            <div>
              <h2 className="text-[1.5rem] font-bold text-[#1F2D2C]">বাংলা</h2>
              <p className="mt-1 cd-small text-[#4A5958]">বাংলায় ব্যবহার করুন</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[1rem] font-medium text-[#276B6A] underline">
              <span>শুরু করুন</span>
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-0.5" />
            </span>
          </motion.button>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.2, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onSelectLang('en')}
            lang="en"
            className="group flex min-h-[144px] flex-col justify-between rounded-[8px] border-2 border-[#276B6A] bg-[#FFF8E8] p-6 text-left transition-colors duration-150 hover:bg-[#DDEEEC]"
          >
            <div>
              <h2 className="text-[1.5rem] font-bold text-[#1F2D2C]">English</h2>
              <p className="mt-1 cd-small text-[#4A5958]">Continue in English</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[1rem] font-medium text-[#276B6A] underline">
              <span>Continue</span>
              <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-0.5" />
            </span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export function HomeWorkspaceScreen({
  lang,
  onSelectWorkspace,
}: {
  lang: Lang | '';
  onSelectWorkspace: (target: 'importer' | 'cnf') => void;
}) {
  return (
    <div className="mx-auto max-w-[960px] px-6 py-12 md:py-16">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
        <h1>{tr(lang, 'Choose your workspace', 'আপনার কর্মক্ষেত্র নির্বাচন করুন')}</h1>
        <p className="cd-lead text-[#4A5958]">
          {tr(lang, 'Review with confidence.', 'নিশ্চিন্তে যাচাই করুন')}
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => onSelectWorkspace('importer')}
          className="group flex min-h-[210px] flex-col justify-between rounded-[8px] border-2 border-[#276B6A] bg-[#FFF8E8] p-7 text-left transition-colors duration-150 hover:bg-[#DDEEEC]"
        >
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] bg-[#DDEEEC] text-[#276B6A]">
              <PackageCheck size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-[1.5rem] font-bold text-[#1F2D2C]">
              {tr(lang, 'Import and Export', 'আমদানি ও রপ্তানি')}
            </h2>
            <p className="mt-2 text-[1rem] text-[#1F2D2C]">
              {tr(
                lang,
                'Prepare and submit import shipment documents.',
                'আমদানি পণ্যের চালানের প্রয়োজনীয় কাগজপত্র প্রস্তুত ও জমা দেওয়া।',
              )}
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-[1rem] font-medium text-[#276B6A] underline">
            <span>{tr(lang, 'Sign in to importer workspace', 'আমদানিকারকের কর্মক্ষেত্রে লগইন')}</span>
            <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </motion.button>

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => onSelectWorkspace('cnf')}
          className="group flex min-h-[210px] flex-col justify-between rounded-[8px] border-2 border-[#276B6A] bg-[#FFF8E8] p-7 text-left transition-colors duration-150 hover:bg-[#DDEEEC]"
        >
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] bg-[#DDEEEC] text-[#276B6A]">
              <ClipboardList size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-[1.5rem] font-bold text-[#1F2D2C]">
              {tr(lang, 'C&F Agency', 'সিএন্ডএফ এজেন্সি')}
            </h2>
            <p className="mt-2 text-[1rem] text-[#1F2D2C]">
              {tr(
                lang,
                'Review incoming dossiers, check evidence side by side, and prepare internal declaration data.',
                'জমা দেওয়া নথি পর্যালোচনা করুন, প্রমাণপত্রগুলো মিলিয়ে যাচাই করুন এবং অভ্যন্তরীণ ব্যবহারের জন্য প্রয়োজনীয় তথ্য প্রস্তুত করুন।',
              )}
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-[1rem] font-medium text-[#276B6A] underline">
            <span>{tr(lang, 'Sign in to C&F agency', 'সিএন্ডএফ এজেন্সিতে লগইন')}</span>
            <ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-0.5" />
          </span>
        </motion.button>
      </div>

    </div>
  );
}

export function LoginScreen({
  lang,
  target,
  onSuccess,
}: {
  lang: Lang | '';
  target: 'importer' | 'cnf';
  onSuccess: (role: Exclude<Role, ''>) => void;
}) {
  const isCnf = target === 'cnf';
  const expectedEmail = isCnf ? 'cnf@demo.test' : 'importer@demo.test';
  const expectedPass = isCnf ? 'Agent123' : 'Importer123';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [authError, setAuthError] = useState('');

  const validateEmail = (val: string): string => {
    const trimmed = val.trim();
    if (!trimmed) {
      return tr(
        lang,
        'Enter your workspace email address.',
        'আপনার কর্মক্ষেত্রের ইমেইল লিখুন।',
      );
    }
    if (!trimmed.includes('@')) {
      return tr(
        lang,
        'Enter a valid email address including "@".',
        '"@" সহ একটি বৈধ ইমেইল লিখুন।',
      );
    }
    return '';
  };

  const validatePassword = (val: string): string => {
    if (!val) {
      return tr(lang, 'Enter your password.', 'আপনার পাসওয়ার্ড লিখুন।');
    }
    return '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    setEmailError(eErr);
    setPasswordError(pErr);
    setAuthError('');

    if (eErr || pErr) {
      const targetId = eErr ? 'login-email' : 'login-password';
      document.getElementById(targetId)?.focus();
      return;
    }

    if (
      email.trim().toLowerCase() !== expectedEmail.toLowerCase() ||
      password !== expectedPass
    ) {
      setAuthError(
        tr(
          lang,
          'Incorrect credentials for this workspace. Use the demo credentials shown above.',
          'এই কর্মক্ষেত্রের জন্য ভুল লগইন তথ্য। উপরে দেখানো নমুনা তথ্য ব্যবহার করুন।',
        ),
      );
      document.getElementById('login-email')?.focus();
      return;
    }

    onSuccess(target);
  };

  const hasSummary = !!(emailError || passwordError || authError);

  return (
    <div className="mx-auto max-w-[520px] px-6 py-10 md:py-14">
      <div className="cd-surface p-6 md:p-8">

        <h1>
          {isCnf
            ? tr(lang, 'C&F agency sign in', 'সিএন্ডএফ এজেন্সি লগইন')
            : tr(lang, 'Importer sign in', 'আমদানিকারক লগইন')}
        </h1>

        <div className="cd-band mt-5 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="cd-small font-bold text-[#1F2D2C]">
                {tr(lang, 'Demo credentials', 'নমুনা লগইন তথ্য')}
              </div>
              <div className="cd-mono cd-small mt-1 text-[#1F2D2C]">
                <div>{expectedEmail}</div>
                <div>{expectedPass}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setEmail(expectedEmail);
                setPassword(expectedPass);
                setEmailError('');
                setPasswordError('');
                setAuthError('');
              }}
              className="cd-btn cd-btn-secondary"
            >
              {tr(lang, 'Fill demo credentials', 'নমুনা তথ্য পূরণ করুন')}
            </button>
          </div>
        </div>

        {hasSummary && (
          <div
            role="alert"
            className="mt-5 rounded-[8px] border border-[#A32C2C] bg-[#FDF0ED] p-4"
          >
            <div className="flex items-center gap-2 font-bold text-[#A32C2C]">
              <AlertCircle size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{tr(lang, 'Sign in could not be completed', 'লগইন সম্পন্ন হয়নি')}</span>
            </div>
            <ul className="mt-2 list-disc pl-6 cd-small text-[#A32C2C] space-y-1">
              {emailError && (
                <li>
                  <a href="#login-email" className="text-[#A32C2C]">
                    {emailError}
                  </a>
                </li>
              )}
              {passwordError && (
                <li>
                  <a href="#login-password" className="text-[#A32C2C]">
                    {passwordError}
                  </a>
                </li>
              )}
              {authError && <li>{authError}</li>}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-email" className="cd-small font-medium text-[#1F2D2C]">
              {tr(lang, 'Email address', 'ইমেইল')}{' '}
              <span className="text-[#4A5958]">{tr(lang, '(required)', '(আবশ্যক)')}</span>
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              aria-required="true"
              aria-invalid={emailError ? 'true' : undefined}
              aria-describedby={emailError ? 'login-email-err' : undefined}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setEmailError(validateEmail(email))}
              placeholder={expectedEmail}
              className="cd-input w-full"
            />
            {emailError && (
              <p id="login-email-err" className="flex items-center gap-1.5 cd-small font-medium text-[#A32C2C]">
                <AlertCircle size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                <span>{emailError}</span>
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-password" className="cd-small font-medium text-[#1F2D2C]">
              {tr(lang, 'Password', 'পাসওয়ার্ড')}{' '}
              <span className="text-[#4A5958]">{tr(lang, '(required)', '(আবশ্যক)')}</span>
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              aria-required="true"
              aria-invalid={passwordError ? 'true' : undefined}
              aria-describedby={passwordError ? 'login-pass-err' : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setPasswordError(validatePassword(password))}
              className="cd-input w-full"
            />
            {passwordError && (
              <p id="login-pass-err" className="flex items-center gap-1.5 cd-small font-medium text-[#A32C2C]">
                <AlertCircle size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                <span>{passwordError}</span>
              </p>
            )}
          </div>

          <button type="submit" className="cd-btn cd-btn-primary w-full">
            {tr(lang, 'Sign in', 'লগইন করুন')}
          </button>
        </form>

      </div>
    </div>
  );
}
