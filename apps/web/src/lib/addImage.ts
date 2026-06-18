import { dispatch } from '../state/store';
import { newElementId } from './ids';

/**
 * Open a file picker, read the chosen image as a base64 data URL, and drop it
 * into `panelId` as an `image` element. Inlining as base64 keeps exported JSON
 * self-contained (D10); large files bloat that JSON, so we warn past ~2MB.
 */
export const pickImage = (panelId: string): void => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = () => {
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      // eslint-disable-next-line no-console
      console.warn(`Image "${file.name}" is ${(file.size / 1e6).toFixed(1)}MB — inlined as base64 it will bloat exported JSON.`);
    }
    const reader = new FileReader();
    reader.onload = () => {
      dispatch({
        type: 'addElement',
        panelId,
        element: {
          id: newElementId(),
          kind: 'image',
          pos: { x: 10, y: 10 },
          size: { w: 200, h: 150 },
          src: String(reader.result),
          fit: 'cover',
        },
      });
    };
    reader.readAsDataURL(file);
  };
  input.click();
};
