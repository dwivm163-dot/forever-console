import { copyFile, mkdir } from 'node:fs/promises';

const files = {
  draco: ['draco_wasm_wrapper.js', 'draco_decoder.wasm'],
  basis: ['basis_transcoder.js', 'basis_transcoder.wasm'],
};
for (const [folder, names] of Object.entries(files)) {
  const from = new URL(`../node_modules/three/examples/jsm/libs/${folder}/`, import.meta.url);
  const to = new URL(`../public/decoders/${folder}/`, import.meta.url);
  await mkdir(to, { recursive: true });
  await Promise.all(names.map(name => copyFile(new URL(name, from), new URL(name, to))));
}
