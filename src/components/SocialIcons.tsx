import type { SocialConfig, SocialPlatformKey } from '../types.ts';

export const SOCIAL_PLATFORM_OPTIONS: {
  key: SocialPlatformKey;
  label: string;
  placeholder: string;
}[] = [
  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/ktownwholesale' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/ktownwholesale' },
  { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@ktownwholesale' },
  { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@ktownwholesale' },
  { key: 'whatsapp', label: 'WhatsApp', placeholder: 'https://wa.me/18656254097' },
  { key: 'x', label: 'X (Twitter)', placeholder: 'https://x.com/ktownwholesale' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/company/ktownwholesale' },
];

export function normalizeSocialUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/[\u0000-\u001f\u007f\\]/.test(trimmed)) return '';
  const candidate = /^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(\/.*)?$/.test(trimmed)
    ? `https://${trimmed}`
    : trimmed;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function SocialBrandIcon({
  platform,
  className = 'h-4 w-4',
}: {
  platform: SocialPlatformKey;
  className?: string;
}) {
  switch (platform) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.6V3.9c-.8-.1-1.6-.2-2.4-.2-2.4 0-4 1.4-4 4.1V10H7.5v3h2.8v8h3.2z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.28 5 12 5 12 5s-6.28 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.72 19 12 19 12 19s6.28 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M16.5 3h-3v12.1a2.6 2.6 0 1 1-1.8-2.5V9.5a5.6 5.6 0 1 0 4.8 5.6V8.8a7 7 0 0 0 4 1.3V7a4 4 0 0 1-4-4z" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M18.24 3H21l-6.02 6.88L22 21h-5.55l-4.35-5.68L7.12 21H4.35l6.44-7.36L3.99 3h5.69l3.93 5.2L18.24 3zm-.97 16.3h1.53L8.8 4.6H7.16l10.11 14.7z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M6.9 8.5H3.6V20h3.3V8.5zM5.25 3.5a1.95 1.95 0 1 0 0 3.9 1.95 1.95 0 0 0 0-3.9zM20.4 13.4c0-3.4-1.8-5.1-4.3-5.1-2 0-2.9 1.1-3.4 1.9V8.5H9.4V20h3.3v-6.1c0-1.6.3-3.1 2.2-3.1 1.9 0 1.9 1.8 1.9 3.2V20h3.3l.3-6.6z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12 2.5a9.4 9.4 0 0 0-8.1 14.1L2.6 21.5l5-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.2a7.8 7.8 0 0 1-4-1.1l-.3-.2-3 .8.8-2.9-.2-.3a7.8 7.8 0 1 1 6.7 3.7zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.8 1-.3.2-.5.1a6.4 6.4 0 0 1-3.1-2.7c-.2-.4.2-.4.6-1.2a.4.4 0 0 0 0-.4l-.7-1.7c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 5 5 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.8 3 .7a2.5 2.5 0 0 0 1.6-1.1 2 2 0 0 0 .1-1.1c-.1-.1-.3-.2-.5-.3z" />
        </svg>
      );
  }
}

interface SocialIconRowProps {
  social?: SocialConfig;
  placement: 'footer' | 'contact';
  variant?: 'dark' | 'light';
  className?: string;
}

export function hasVisibleSocialLinks(
  social: SocialConfig | undefined,
  placement: 'footer' | 'contact',
): boolean {
  if (!social || !social.showIcons) return false;
  if (placement === 'footer' && !social.showInFooter) return false;
  if (placement === 'contact' && !social.showInContact) return false;
  return social.links.some((item) => item.enabled);
}

export function SocialIconRow({
  social,
  placement,
  variant = 'dark',
  className = '',
}: SocialIconRowProps) {
  if (!social || !hasVisibleSocialLinks(social, placement)) return null;

  const visibleLinks = social.links.filter((item) => item.enabled);

  const activeBtnClasses =
    variant === 'dark'
      ? 'border-white/15 bg-white/5 text-slate-200 hover:border-[#38bdf8] hover:bg-[#0077e6] hover:text-white'
      : 'border-slate-200 bg-white text-[#0b2131] hover:border-[#0077e6] hover:bg-[#0077e6] hover:text-white';

  const pendingBtnClasses =
    variant === 'dark'
      ? 'border-white/10 bg-white/5 text-slate-400 cursor-default'
      : 'border-slate-200 bg-slate-50 text-slate-400 cursor-default';

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} aria-label="Social media links">
      {visibleLinks.map((item) => {
        const safeUrl = normalizeSocialUrl(item.url);
        const label = item.label || item.platform;
        if (safeUrl) {
          return (
            <a
              key={item.id}
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${activeBtnClasses}`}
            >
              <SocialBrandIcon platform={item.platform} className="h-4 w-4" />
            </a>
          );
        }
        return (
          <span
            key={item.id}
            role="img"
            aria-label={`${label} (coming soon)`}
            title={`${label} — coming soon`}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border ${pendingBtnClasses}`}
          >
            <SocialBrandIcon platform={item.platform} className="h-4 w-4" />
          </span>
        );
      })}
    </div>
  );
}
