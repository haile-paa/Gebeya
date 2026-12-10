// web/lib/removeBackground.js
// Runs the background-removal model in the seller's browser (no server cost; the photo stays local until upload).
// It is loaded from a CDN at runtime on purpose: the library ships WebAssembly/ONNX code that Next.js cannot bundle.
// NOTE: @imgly/background-removal is AGPL-3.0. Check its licence terms before a commercial launch, or swap this
// function for a hosted API or your own rembg service. Only this file needs to change.
const LIB = 'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm';

export async function removeBackground(source, onProgress) {
  const lib = await import(/* webpackIgnore: true */ LIB);
  const blob = await lib.removeBackground(source, {
    output: { format: 'image/png' },
    progress: (_key, current, total) => {
      if (onProgress && total) onProgress(Math.min(1, current / total));
    },
  });
  return new File([blob], 'cutout.png', { type: 'image/png' });
}
