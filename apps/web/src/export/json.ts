import type { SplitNode } from 'core';
import { exportCode } from './code';

/** Trigger a browser download of `text` as `filename`. */
export const downloadText = (text: string, filename: string, mime = 'text/plain'): void => {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

/** Lossless JSON export of the layout tree (including typed `content`). */
export const exportJson = (tree: SplitNode): void => {
  downloadText(
    JSON.stringify(tree, null, 2),
    `splitting-config-${Date.now()}.json`,
    'application/json'
  );
};

export const downloadCode = (tree: SplitNode): void => {
  downloadText(
    exportCode(tree),
    `splitting-export-${Date.now()}.html`,
    'text/html'
  );
};

export const copyCode = async (tree: SplitNode): Promise<void> => {
  await navigator.clipboard.writeText(exportCode(tree));
  alert('Code copied to clipboard!');
};
