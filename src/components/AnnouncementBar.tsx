import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { AnnouncementConfig } from '../types.ts';
import type { AppRoute } from './Header.tsx';

const DISMISS_KEY = 'ktown_announcement_dismissed';

interface AnnouncementBarProps {
  announcement?: AnnouncementConfig;
  onNavigate: (path: AppRoute) => void;
}

export function AnnouncementBar({ announcement, onNavigate }: AnnouncementBarProps) {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (!announcement || !announcement.enabled || !announcement.text.trim() || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="relative bg-[#071722] text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-x-3 gap-y-1 px-10 py-2 text-center text-xs sm:text-[13px]">
        <p className="leading-snug text-slate-100">{announcement.text}</p>
        {announcement.linkText && announcement.linkUrl && (() => {
          const rawUrl = announcement.linkUrl.trim();
          const isInternal = rawUrl.startsWith('/') && !rawUrl.startsWith('//');
          let isExternal = false;
          if (!isInternal) {
            try {
              const parsed = new URL(rawUrl);
              isExternal = parsed.protocol === 'https:' || parsed.protocol === 'http:';
            } catch {
              isExternal = false;
            }
          }
          if (isInternal) {
            return (
              <button
                type="button"
                onClick={() => onNavigate(rawUrl as AppRoute)}
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#38bdf8] underline-offset-2 hover:text-white hover:underline"
              >
                {announcement.linkText}
                <ArrowRight className="h-3 w-3" />
              </button>
            );
          }
          if (isExternal) {
            return (
              <a
                href={rawUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#38bdf8] underline-offset-2 hover:text-white hover:underline"
              >
                {announcement.linkText}
                <ArrowRight className="h-3 w-3" />
              </a>
            );
          }
          return null;
        })()}
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss announcement"
        className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-slate-400 transition-colors hover:bg-white/10 hover:text-white sm:right-4"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
