import { useState } from 'react';
import {
  Leaf,
  Flame,
  Wind,
  ScrollText,
  Sparkles,
  Coffee,
  Package,
  ShieldCheck,
  Store,
  Droplet,
} from 'lucide-react';
import type { CategoryIconKey } from '../types.ts';

export function getCategoryIcon(iconKey: CategoryIconKey) {
  switch (iconKey) {
    case 'leaf':
      return Leaf;
    case 'flame':
      return Flame;
    case 'wind':
      return Wind;
    case 'scroll':
      return ScrollText;
    case 'sparkles':
      return Sparkles;
    case 'coffee':
      return Coffee;
    case 'shield':
      return ShieldCheck;
    case 'store':
      return Store;
    case 'droplet':
      return Droplet;
    case 'package':
    default:
      return Package;
  }
}

export const CATEGORY_ICON_OPTIONS: { key: CategoryIconKey; label: string }[] = [
  { key: 'leaf', label: 'Tobacco Leaf' },
  { key: 'flame', label: 'Cigars & Wraps' },
  { key: 'scroll', label: 'Papers & Cones' },
  { key: 'wind', label: 'Vapes & Devices' },
  { key: 'droplet', label: 'Glass & Hookah' },
  { key: 'sparkles', label: 'Lighters & Torch' },
  { key: 'coffee', label: 'Snacks & Drinks' },
  { key: 'store', label: 'C-Store Supplies' },
  { key: 'package', label: 'General Wholesale' },
  { key: 'shield', label: 'Compliant Lines' },
];

interface CategoryVisualProps {
  imageUrl?: string;
  iconKey: CategoryIconKey;
  title: string;
  subtitle?: string;
  variant?: 'navy' | 'light';
  className?: string;
}

export function CategoryVisual({
  imageUrl,
  iconKey,
  title,
  subtitle,
  variant = 'navy',
  className = '',
}: CategoryVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const Icon = getCategoryIcon(iconKey);
  const hasValidImage = Boolean(imageUrl && imageUrl.trim().length > 0 && !imgFailed);

  if (hasValidImage) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const isNavy = variant === 'navy';

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden ${
        isNavy ? 'bg-[#0b2131] text-white' : 'bg-[#f1f5f9] text-[#0b2131]'
      } ${className}`}
      role="img"
      aria-label={title}
    >
      {/* Subtle architectural grid lines matching K-Town Wholesale brand geometry */}
      <svg
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full ${
          isNavy ? 'opacity-[0.09]' : 'opacity-[0.35]'
        }`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${variant}-${iconKey}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke={isNavy ? '#00a6fb' : '#cbd5e1'}
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${variant}-${iconKey})`} />
      </svg>

      {/* Diagonal brand stripe echoing the K-Town logo accent */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rotate-12 rounded-2xl ${
          isNavy ? 'bg-[#0077e6]/25' : 'bg-[#0077e6]/10'
        }`}
      />

      <div className="relative z-10 flex flex-col items-center px-4 text-center">
        <div
          className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-200 group-hover:-translate-y-0.5 ${
            isNavy
              ? 'bg-[#0077e6]/20 text-[#38bdf8] ring-1 ring-[#38bdf8]/30'
              : 'bg-white text-[#0077e6] ring-1 ring-slate-200 shadow-xs'
          }`}
        >
          <Icon className="h-6 w-6" strokeWidth={1.75} />
        </div>
        {subtitle && (
          <span
            className={`text-xs font-medium tracking-wide ${
              isNavy ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
