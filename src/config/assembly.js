import manifest from '../../forever-console-codex-assets/models/parts-manifest.json';

export const dimensions = Object.fromEntries(manifest.parts.map(part => [part.file, part.dimensionsMeters]));

// Closed reference coordinates in meters. Offsets are from matching decoded
// Draco vertices and accessor bounds with the combined reference.
const part = (id, name, group, millimeters, separation, slide = false) => ({
  id, name, group, slide,
  file: `models/parts/${id}.glb`,
  position: millimeters.map(value => value / 1000),
  rotation: [0, 0, 0],
  scale: [1, 1, 1],
  exploded: separation.map(value => value / 1000),
});

export const assembly = [
  part('touchscreen', 'Touchscreen panel', 'display', [.3662, 7.4501, -3.0518], [0, 102, -57], true),
  part('display-housing', 'Display housing', 'display', [-.1984, 7.95, -2.1362], [0, 74, -41], true),
  part('back', 'Display backing', 'display', [.3662, 4.2, -2.3193], [0, 50, -30], true),
  part('guide-tracks', 'Guide tracks', 'slide', [.0161, 1.8, -34.5845], [0, 41, -23], true),
  part('sliding-bracket', 'Sliding carriage', 'slide', [-.6231, 3.7506, -32.1145], [0, 22, -10]),
  part('faceplate', 'Controller faceplate', 'face', [.1984, 2.05, 1.1292], [0, 23, 15]),
  part('left-joystick', 'Left joystick', 'face', [-79.8017, 2.55, 2.8643], [-50, 43, 17]),
  part('right-joystick', 'Right joystick', 'face', [80.206, 2.55, 27.865], [55, 43, 44]),
  part('d-pad', 'Directional pad', 'face', [-79.7617, 3.55, 31.1199], [-45, 43, 46]),
  part('action-buttons', 'Action buttons', 'face', [79.5167, 3.55, -.5404], [50, 43, 12]),
  part('function-button', 'Function button', 'face', [-15.4998, 3.55, 6.9535], [-12, 46, 49]),
  part('home-button', 'Home button', 'face', [.4995, 3.55, 6.9535], [0, 46, 54]),
  part('menu-button', 'Menu button', 'face', [15.5002, 3.55, 6.9535], [12, 46, 49]),
  part('main-chassis', 'Permanent chassis', 'chassis', [.1984, -3.45, .1221], [0, 0, 30]),
  part('compute-cartridge', 'Compute cartridge', 'compute', [-2.4872, -4.4182, -9.0637], [165, -16, 8]),
  part('battery', 'Battery module', 'battery', [24.0021, -5.45, 18.9514], [25, -24, 65]),
  part('storage', 'Storage module', 'storage', [-44.22, -5.45, 18.9514], [-27, -24, 65]),
  part('rear-panel', 'Rear panel', 'rear', [-3.0212, -10.45, -.061], [0, -38, 124]),
];

export const slideTravel = [0, 0, -.07];
export const reference = 'models/forever-console-reference.glb';
