import type { DevicePreset } from '../state/types';

export const DEVICE_PRESETS: DevicePreset[] = [
  {
    id: 'mobile-sm',
    label: 'Mobile S',
    shortLabel: '390',
    width: 390,
    height: 844,
    icon: 'smartphone',
  },
  {
    id: 'mobile-lg',
    label: 'Mobile L',
    shortLabel: '430',
    width: 430,
    height: 932,
    icon: 'smartphone',
  },
  {
    id: 'tablet',
    label: 'Tablet',
    shortLabel: '768',
    width: 768,
    height: 1024,
    icon: 'tablet',
  },
  {
    id: 'desktop',
    label: 'Desktop',
    shortLabel: '1440',
    width: 1440,
    height: 900,
    icon: 'monitor',
  },
  {
    id: 'wide',
    label: 'Wide',
    shortLabel: '1920',
    width: 1920,
    height: 1080,
    icon: 'monitor',
  },
];
