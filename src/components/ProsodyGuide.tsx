import React, { useMemo } from 'react';
import { LanguageMode } from '../types/curriculum';
import { analyzeProsody } from '../utils/prosody';

interface ProsodyGuideProps {
  text: string;
  languageMode: LanguageMode;
  compact?: boolean;
}

/**
 * Displays sentence stress (bold emerald content words), connected-speech
 * linking cues (C‿V), and clear intonation badges (↗ / ↘) so learners speak naturally.
 */
export const ProsodyGuide: React.FC<ProsodyGuideProps> = ({
  text,
  languageMode,
  compact = false,
}) => {
  const prosody = useMemo(() => analyzeProsody(text), [text]);
  const toneShort =
    prosody.intonation.arrow === '↗'
      ? languageMode === 'en'
        ? '↗ Rise'
        : '↗ Lên giọng'
      : languageMode === 'en'
        ? '↘ Fall'
        : '↘ Hạ giọng';

  if (compact) {
    return (
      <div className="mt-2 pt-2 border-t border-slate-100/80 space-y-1.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 leading-relaxed">
          <span className="text-slate-500 font-medium">
            {languageMode === 'en' ? 'Stress:' : 'Nhấn:'}
          </span>
          <span>
            {prosody.tokens.map((tok, i) => (
              <React.Fragment key={i}>
                {i > 0 && ' '}
                <span
                  className={
                    tok.stressed
                      ? 'font-bold text-[#047857]'
                      : 'text-slate-500'
                  }
                >
                  {tok.text}
                </span>
              </React.Fragment>
            ))}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] font-semibold text-xs">
            {toneShort}
          </span>
          {prosody.links.length > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
              <span className="text-slate-500">
                {languageMode === 'en' ? 'Link:' : 'Nối:'}
              </span>
              <span>{prosody.links[0].replace(/‿/g, ' ‿ ')}</span>
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 space-y-2 text-xs sm:text-sm">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide shrink-0">
          {languageMode === 'en' ? 'Stress' : 'Nhấn nhịp'}:
        </span>
        <span className="text-sm sm:text-[15px] leading-relaxed">
          {prosody.tokens.map((tok, i) => (
            <React.Fragment key={i}>
              {i > 0 && ' '}
              <span
                className={
                  tok.stressed
                    ? 'font-bold text-[#047857] dark:text-emerald-400 underline decoration-[#A7F3D0] dark:decoration-emerald-700 decoration-2 underline-offset-4'
                    : 'text-slate-500 dark:text-slate-400'
                }
              >
                {tok.text}
              </span>
            </React.Fragment>
          ))}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#ECFDF5] dark:bg-emerald-950/60 border border-[#A7F3D0] dark:border-emerald-800 text-[#047857] dark:text-emerald-300 font-semibold">
          {toneShort}
        </span>

        {prosody.links.length > 0 && (
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              {languageMode === 'en' ? 'Link:' : 'Nối âm:'}
            </span>
            {prosody.links.map((link) => (
              <span
                key={link}
                className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                {link.replace(/‿/g, ' ‿ ')}
              </span>
            ))}
          </span>
        )}
      </div>
    </div>
  );
};
