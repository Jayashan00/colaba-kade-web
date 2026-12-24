// Copies two browser engines from node_modules into /public so the shop serves them itself:
//   /ocr  the bank-slip reader (Tesseract OCR + English data)
//   /ort  the ONNX runtime used to cut product photos out of their background for the 3D view
// Runs on install and before every build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = [
  ['node_modules/tesseract.js/dist/worker.min.js', 'ocr/worker.min.js'],
  ['node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js', 'ocr/tesseract-core-simd-lstm.wasm.js'],
  ['node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', 'ocr/eng.traineddata.gz'],
  ['node_modules/onnxruntime-web/dist/ort.wasm.min.js', 'ort/ort.wasm.min.js'],
  ['node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs', 'ort/ort-wasm-simd-threaded.mjs'],
  ['node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm', 'ort/ort-wasm-simd-threaded.wasm'],
];
for (const [from, to] of files) {
  try { const src = path.join(root, from), dst = path.join(root, 'public', to); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); }
  catch (e) { console.warn('[copy-runtime] could not copy', from, '-', e.message); }
}
console.log('[copy-runtime] slip reader and cut-out engine are in public/ocr and public/ort');
