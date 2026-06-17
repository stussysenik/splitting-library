import { useState, useRef, useEffect } from 'react';
import { Smartphone, Tablet, Monitor, LayoutTemplate, Settings2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { DevicePreset, AccentColor } from '../state/types';
import { dispatch } from '../state/store';
import { DEVICE_PRESETS } from './devicePresets';
import { ACCENT_MAP } from '../theme/accentConfig';
import { cn } from '../lib/cn';

const ACCENT_COLORS: AccentColor[] = ['blue', 'violet', 'emerald', 'rose', 'amber', 'cyan'];

const ICONS = {
  smartphone: Smartphone,
  tablet: Tablet,
  monitor: Monitor,
} as const;

interface Props {
  activePreset: DevicePreset;
  accent: AccentColor;
}

const CustomForm = ({ onClose }: { onClose: () => void }) => {
  const [w, setW] = useState('1440');
  const [h, setH] = useState('900');
  const wRef = useRef<HTMLInputElement>(null);

  useEffect(() => { wRef.current?.focus(); wRef.current?.select(); }, []);

  const apply = () => {
    const width = parseInt(w) || 1440;
    const height = parseInt(h) || 900;
    if (width > 0 && height > 0) {
      dispatch({
        type: 'setCanvasPreset',
        preset: {
          id: 'custom',
          label: 'Custom',
          shortLabel: `${width}`,
          width,
          height,
          icon: 'monitor',
        },
      });
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 4 }}
      className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl shadow-xl p-3 flex flex-col gap-2.5 min-w-[180px]"
      onKeyDown={(e) => { if (e.key === 'Enter') apply(); if (e.key === 'Escape') onClose(); }}
    >
      <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wide">Custom size</p>
      <div className="flex items-center gap-1.5">
        <input
          ref={wRef}
          type="number"
          value={w}
          onChange={(e) => setW(e.target.value)}
          placeholder="W"
          className="w-16 h-7 px-2 text-xs text-center font-medium bg-zinc-100 dark:bg-zinc-800 rounded-lg border-0 outline-none focus:ring-1 focus:ring-blue-500 text-zinc-900 dark:text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span className="text-zinc-400 text-xs font-medium">×</span>
        <input
          type="number"
          value={h}
          onChange={(e) => setH(e.target.value)}
          placeholder="H"
          className="w-16 h-7 px-2 text-xs text-center font-medium bg-zinc-100 dark:bg-zinc-800 rounded-lg border-0 outline-none focus:ring-1 focus:ring-blue-500 text-zinc-900 dark:text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
      </div>
      <button
        onClick={apply}
        className="w-full py-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-semibold hover:opacity-90 transition-opacity"
      >
        Apply
      </button>
    </motion.div>
  );
};

export const DeviceBar = ({ activePreset, accent }: Props) => {
  const [showCustom, setShowCustom] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showCustom) return;
    const onPointer = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setShowCustom(false);
    };
    window.addEventListener('pointerdown', onPointer);
    return () => window.removeEventListener('pointerdown', onPointer);
  }, [showCustom]);

  return (
    <div ref={barRef} className="relative flex items-center gap-1.5">
      {/* Device preset buttons */}
      <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-900/80 backdrop-blur border border-zinc-200/60 dark:border-zinc-800/60">
        {DEVICE_PRESETS.map((preset) => {
          const Icon = ICONS[preset.icon];
          const active = preset.id === activePreset.id;
          return (
            <motion.button
              key={preset.id}
              onClick={() => { dispatch({ type: 'setCanvasPreset', preset }); setShowCustom(false); }}
              whileTap={{ scale: 0.95 }}
              title={`${preset.label} — ${preset.width}×${preset.height}`}
              className={cn(
                'relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                active
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
              )}
            >
              <Icon size={12} strokeWidth={active ? 2.5 : 1.75} />
              <span>{preset.shortLabel}</span>
            </motion.button>
          );
        })}

        {/* Custom size button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCustom((v) => !v)}
          title="Custom canvas size"
          className={cn(
            'relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
            activePreset.id === 'custom'
              ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
              : showCustom
                ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
          )}
        >
          <Settings2 size={12} strokeWidth={showCustom || activePreset.id === 'custom' ? 2.5 : 1.75} />
          <span>{activePreset.id === 'custom' ? `${activePreset.width}` : 'Custom'}</span>
        </motion.button>
      </div>

      {/* Separator */}
      <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-800" />

      {/* Template picker trigger */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => { setShowCustom(false); dispatch({ type: 'setShowTemplatePicker', open: true }); }}
        title="Load wireframe template"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 bg-zinc-100/80 dark:bg-zinc-900/80 backdrop-blur border border-zinc-200/60 dark:border-zinc-800/60 transition-colors"
      >
        <LayoutTemplate size={12} />
        <span>Templates</span>
      </motion.button>

      {/* Separator */}
      <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-800" />

      {/* Accent color swatches */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-900/80 backdrop-blur border border-zinc-200/60 dark:border-zinc-800/60">
        {ACCENT_COLORS.map((color) => (
          <motion.button
            key={color}
            whileTap={{ scale: 0.88 }}
            onClick={() => dispatch({ type: 'setAccent', accent: color })}
            title={`Accent: ${color}`}
            className={cn(
              'w-5 h-5 rounded-full transition-all',
              ACCENT_MAP[color].swatch,
              accent === color
                ? 'ring-2 ring-offset-1 ring-offset-white dark:ring-offset-zinc-900 ring-zinc-900/30 dark:ring-white/30 scale-110'
                : 'opacity-50 hover:opacity-100 hover:scale-110'
            )}
          />
        ))}
      </div>

      {/* Custom size popover */}
      <AnimatePresence>
        {showCustom && <CustomForm onClose={() => setShowCustom(false)} />}
      </AnimatePresence>
    </div>
  );
};
