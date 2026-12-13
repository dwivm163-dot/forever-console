FOREVER CONSOLE / INTERACTIVE 3D ASSETS

These exports are from Shapr3D. All separate GLBs are valid and include geometry/materials.

IMPORTANT: Each separately exported part has been recentered at or near the origin. This package CANNOT assemble correctly by placing every asset at [0,0,0]. Use a per-part transform configuration for positions/rotations, and calibrate to the combined reference.

Original combined file: models/forever-console-reference.glb
Component files: models/parts/*.glb
Parts and bounding dimensions: models/parts-manifest.json
Units: meters, Y is thickness (generally), X long axis, Z short axis. Screen slides along Z (sign must be verified against assembled reference) for 0.070m.

Use a development calibration mode with gizmos and numeric XYZ transforms to arrange independently exported parts. Save resulting transforms to an assembly-config.json (or TS config) so the scene reassembles consistently. Use the combined GLB as a translucent or togglable visual reference while aligning parts; never render both models together in production. The reference GLB groups by material, not semantic components, and may already represent an open position, so verify the intended home/closed positions carefully.

Use DRACOLoader and KTX2Loader via GLTFLoader (and a renderer configured for KTX2 support); GLBs contain Draco/KTX2 compression extensions.

Avoid claiming full open/close or exploded animations work until assembled transforms are correct.
