import { defineConfig, presetUno, presetAttributify } from 'unocss';

export default defineConfig({
  presets: [
    presetUno(),
    presetAttributify(),
  ],
  shortcuts: {
    'bg-main': 'bg-white dark:bg-[#050505]',
    'text-main': 'text-zinc-900 dark:text-white',
    'border-main': 'border-zinc-200 dark:border-zinc-800/50',
    'bg-panel': 'bg-zinc-100/50 dark:bg-zinc-900/30',
    'bg-surface': 'bg-white dark:bg-zinc-950/50',
  },
});
