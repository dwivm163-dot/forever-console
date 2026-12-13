# FOREVER CONSOLE

A speculative 2030 handheld product site. The viewers use the supplied Shapr3D reference and all 18 independent GLBs with their original geometry, materials, and textures.

## Run locally

Use Node.js 22 or later.

```sh
npm install
npm run dev
npm run build
```

The install script copies the Draco and Basis Universal decoders from Three.js into `public/decoders`. The site loads the models and decoders locally.

## Assembly calibration

Open **Architecture → Assembly calibration**, or start the site with `?calibrate#architecture`. Reassemble before checking positions against the closed reference. Switch on **Reference overlay** to superimpose the assembled GLB, or **Reference only** to inspect the combined export by itself. Changes are saved in this browser. Use **Reset component** to restore its shipped transform, or export the current assembly with **Copy JSON** or **Download JSON**.

`src/config/assembly.js` contains the default transforms. The model uses meters, with X as width, Y as thickness, and Z as the short axis. The combined export measures approximately 230 × 104 × 22 mm (X × Z × Y). Opening translates the display housing, touchscreen, backing, and guide tracks 70 mm along negative Z. The carriage stays stationary.

The offsets were reconstructed by matching Draco-decoded vertices and primitive bounds to the closed reference. The combined export merges and simplifies several surfaces. The small controls and carriage are approximate placements, and the similar function and menu buttons should be checked against the source CAD if their handedness matters.
