import { Smartphone, Tablet, Monitor, LayoutTemplate } from 'lucide-react';
import { motion } from 'framer-motion';
import type { DevicePreset } from '../state/types';
import { dispatch } from '../state/store';
import { DEVICE_PRESETS } from './devicePresets';
import { cn } from '../lib/cn';

const ICONS = {
  smartphone: Smartphone,
  tablet: Tablet,
  monitor: Monitor,
} as const;

interface Props {
  activePreset: DevicePreset;
}

export const DeviceBar = ({ activePreset }: Props) => {
  return (
    <div className="flex items-center gap-1.5">
      {/* Device preset buttons */}
      <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-900/80 backdrop-blur border border-zinc-200/60 dark:border-zinc-800/60">
        {DEVICE_PRESETS.map((preset) => {
          const Icon = ICONS[preset.icon];
          const active = preset.id === activePreset.id;
          return (
            <motion.button
              key={preset.id}
              onClick={() => dispatch({ type: 'setCanvasPreset', preset })}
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
      </div>

      {/* Separator */}
      <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-800" />

      {/* Template picker trigger */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => dispatch({ type: 'setShowTemplatePicker', open: true })}
        title="Load wireframe template"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 bg-zinc-100/80 dark:bg-zinc-900/80 backdrop-blur border border-zinc-200/60 dark:border-zinc-800/60 transition-colors"
      >
        <LayoutTemplate size={12} />
        <span>Templates</span>
      </motion.button>
    </div>
  );
};
