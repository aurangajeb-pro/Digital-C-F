import { ArrowLeft, BookOpen, Globe, LogOut } from 'lucide-react';
import type { Lang, Role, Screen } from '../../types/cleardesk';
import { tr } from '../../data/catalog';

interface TopHeaderProps {
  lang: Lang | '';
  role: Role;
  screen: Screen;
  entryOnly?: boolean;
  onNavigate: (s: Screen) => void;
  onLogout: () => void;
  onBack?: () => void;
  onGuide?: () => void;
}

export function TopHeader({
  lang,
  role,
  screen,
  entryOnly = false,
  onNavigate,
  onLogout,
  onBack,
  onGuide,
}: TopHeaderProps) {
  if (screen === 'language' && !onBack) return null;

  return (
    <header className="cd-no-print sticky top-0 z-20 border-b border-[#1F2D2C]/15 bg-[#FFF8E8]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3">
        <div className="flex items-center gap-2">
        {onBack && (
          <button type="button" onClick={onBack} aria-label={tr(lang, 'Go back', 'পেছনে যান')}
            title={tr(lang, 'Go back', 'পেছনে যান')}
            className="inline-flex size-11 items-center justify-center rounded-[6px] text-[#276B6A] hover:bg-[#DDEEEC]">
            <ArrowLeft size={22} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onNavigate(role === 'cnf' ? 'cnf' : role === 'importer' ? 'importer' : 'home')}
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-[6px] px-1 text-left text-[1.25rem] font-bold text-[#1F2D2C] whitespace-nowrap shrink-0"
        >
          <span>Digital-C-F</span>
        </button>
        </div>

        {/* Zone 2: Clean workspace navigation links */}
        <nav
          aria-label={tr(lang, 'Workspace navigation', 'কর্মক্ষেত্র নেভিগেশন')}
          className="flex flex-wrap items-center gap-3 md:gap-5"
        >
          {!entryOnly && role === 'cnf' && (
            <button
              type="button"
              onClick={() => onNavigate('cnf')}
              className={`cd-btn cd-btn-text whitespace-nowrap shrink-0 ${
                screen === 'cnf' || screen === 'review' ? 'font-bold text-[#1D5655]' : ''
              }`}
            >
              {tr(lang, 'Agency dashboard', 'এজেন্সি ড্যাশবোর্ড')}
            </button>
          )}
          {!entryOnly && role && (
            <button
              type="button"
              onClick={() => onNavigate('importer')}
              className={`cd-btn cd-btn-text whitespace-nowrap shrink-0 ${
                screen === 'importer' || screen === 'sent' || screen === 'notifications'
                  ? 'font-bold text-[#1D5655]'
                  : ''
              }`}
            >
              {tr(lang, 'Importer workspace', 'আমদানিকারকের কর্মক্ষেত্র')}
            </button>
          )}
          {lang && screen !== 'language' && (
            <button
              type="button"
              onClick={() => onNavigate('language')}
              className="cd-btn cd-btn-text cd-btn-plain cd-header-language whitespace-nowrap shrink-0"
            >
              <Globe size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{tr(lang, 'Language', 'ভাষা')}</span>
            </button>
          )}
          {onGuide && <button type="button" onClick={onGuide} className="cd-btn cd-btn-text cd-btn-plain whitespace-nowrap">
            <BookOpen size={18} aria-hidden="true" />{tr(lang, 'Guide', 'ব্যবহার নির্দেশিকা')}
          </button>}
        </nav>

        {/* Zone 3: Session actions */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {role && (
            <button
              type="button"
              onClick={onLogout}
              className="cd-btn cd-btn-secondary cd-header-logout whitespace-nowrap shrink-0"
            >
              <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
              <span>{tr(lang, 'Log out', 'লগআউট')}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
