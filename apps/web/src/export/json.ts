import type { SplitNode } from 'core';

/** Trigger a browser download of `text` as `filename`. */
export const downloadText = (text: string, filename: string, mime = 'text/plain'): void => {
  const href = `data:${mime};charset=utf-8,` + encodeURIComponent(text);
  const a = document.createElement('a');
  a.setAttribute('href', href);
  a.setAttribute('download', filename);
  document.body.appendChild(a);
  a.click();
  a.remove();
};

/** Lossless JSON export of the layout tree (including typed `content`). */
export const exportJson = (tree: SplitNode): void => {
  downloadText(
    JSON.stringify(tree, null, 2),
    `splitting-config-${Date.now()}.json`,
    'application/json'
  );
};
