import type { AccentColor } from '../state/types';

/** Per-accent static Tailwind/UnoCSS class sets.
 *  All class names must be string literals here so UnoCSS includes them. */
export interface AccentClasses {
  /** Active panel ring */
  ring: string;
  /** Active panel border */
  border: string;
  /** Active panel background tint */
  bg: string;
  /** Active panel label text */
  text: string;
  /** Inactive panel hover border */
  hoverBorder: string;
  /** Primary action button hover bg */
  btnHoverBg: string;
  /** Primary action button hover border */
  btnHoverBorder: string;
  /** Resize handle hover/active */
  handleHover: string;
  handleActive: string;
  handleDot: string;
  handleGlow: string;
  /** Swatch dot color for the picker */
  swatch: string;
  /** Custom button active state */
  customActive: string;
}

export const ACCENT_MAP: Record<AccentColor, AccentClasses> = {
  blue: {
    ring: 'ring-blue-600 dark:ring-blue-400',
    border: 'border-blue-600/60 dark:border-blue-400/60',
    bg: 'bg-blue-500/[0.04]',
    text: 'text-blue-700 dark:text-blue-300',
    hoverBorder: 'hover:border-blue-500/40',
    btnHoverBg: 'hover:bg-blue-600',
    btnHoverBorder: 'hover:border-blue-400',
    handleHover: 'group-hover:bg-blue-500/50',
    handleActive: 'group-active:bg-blue-500',
    handleDot: 'group-hover:bg-blue-400',
    handleGlow: 'bg-blue-500/10',
    swatch: 'bg-blue-500',
    customActive: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  violet: {
    ring: 'ring-violet-600 dark:ring-violet-400',
    border: 'border-violet-600/60 dark:border-violet-400/60',
    bg: 'bg-violet-500/[0.04]',
    text: 'text-violet-700 dark:text-violet-300',
    hoverBorder: 'hover:border-violet-500/40',
    btnHoverBg: 'hover:bg-violet-600',
    btnHoverBorder: 'hover:border-violet-400',
    handleHover: 'group-hover:bg-violet-500/50',
    handleActive: 'group-active:bg-violet-500',
    handleDot: 'group-hover:bg-violet-400',
    handleGlow: 'bg-violet-500/10',
    swatch: 'bg-violet-500',
    customActive: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  },
  emerald: {
    ring: 'ring-emerald-600 dark:ring-emerald-400',
    border: 'border-emerald-600/60 dark:border-emerald-400/60',
    bg: 'bg-emerald-500/[0.04]',
    text: 'text-emerald-700 dark:text-emerald-300',
    hoverBorder: 'hover:border-emerald-500/40',
    btnHoverBg: 'hover:bg-emerald-600',
    btnHoverBorder: 'hover:border-emerald-400',
    handleHover: 'group-hover:bg-emerald-500/50',
    handleActive: 'group-active:bg-emerald-500',
    handleDot: 'group-hover:bg-emerald-400',
    handleGlow: 'bg-emerald-500/10',
    swatch: 'bg-emerald-500',
    customActive: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  rose: {
    ring: 'ring-rose-600 dark:ring-rose-400',
    border: 'border-rose-600/60 dark:border-rose-400/60',
    bg: 'bg-rose-500/[0.04]',
    text: 'text-rose-700 dark:text-rose-300',
    hoverBorder: 'hover:border-rose-500/40',
    btnHoverBg: 'hover:bg-rose-600',
    btnHoverBorder: 'hover:border-rose-400',
    handleHover: 'group-hover:bg-rose-500/50',
    handleActive: 'group-active:bg-rose-500',
    handleDot: 'group-hover:bg-rose-400',
    handleGlow: 'bg-rose-500/10',
    swatch: 'bg-rose-500',
    customActive: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  },
  amber: {
    ring: 'ring-amber-500 dark:ring-amber-400',
    border: 'border-amber-500/60 dark:border-amber-400/60',
    bg: 'bg-amber-500/[0.04]',
    text: 'text-amber-700 dark:text-amber-300',
    hoverBorder: 'hover:border-amber-500/40',
    btnHoverBg: 'hover:bg-amber-500',
    btnHoverBorder: 'hover:border-amber-400',
    handleHover: 'group-hover:bg-amber-500/50',
    handleActive: 'group-active:bg-amber-500',
    handleDot: 'group-hover:bg-amber-400',
    handleGlow: 'bg-amber-500/10',
    swatch: 'bg-amber-400',
    customActive: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  cyan: {
    ring: 'ring-cyan-600 dark:ring-cyan-400',
    border: 'border-cyan-600/60 dark:border-cyan-400/60',
    bg: 'bg-cyan-500/[0.04]',
    text: 'text-cyan-700 dark:text-cyan-300',
    hoverBorder: 'hover:border-cyan-500/40',
    btnHoverBg: 'hover:bg-cyan-600',
    btnHoverBorder: 'hover:border-cyan-400',
    handleHover: 'group-hover:bg-cyan-500/50',
    handleActive: 'group-active:bg-cyan-500',
    handleDot: 'group-hover:bg-cyan-400',
    handleGlow: 'bg-cyan-500/10',
    swatch: 'bg-cyan-500',
    customActive: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  },
};
