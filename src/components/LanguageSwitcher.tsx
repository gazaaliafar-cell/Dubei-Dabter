import React from 'react';
import {LANGUAGE_LABELS} from '../i18n';
import {Language} from '../types';

interface LanguageSwitcherProps {
  language: Language;
  onChange: (lang: Language) => void;
  tone?: 'light' | 'dark';
  compact?: boolean;
}

const ORDER: Language[] = ['am', 'aa', 'en'];

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  language,
  onChange,
  tone = 'light',
  compact = false,
}) => {
  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex items-center gap-1 rounded-xl p-1 ${
        tone === 'dark' ? 'bg-white/10' : 'bg-slate-100'
      }`}
    >
      {ORDER.map((code) => {
        const active = language === code;
        const label = compact
          ? LANGUAGE_LABELS[code].short
          : LANGUAGE_LABELS[code].native;
        return (
          <button
            key={code}
            type="button"
            onClick={() => onChange(code)}
            aria-pressed={active}
            className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              tone === 'dark'
                ? active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
                : active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};
