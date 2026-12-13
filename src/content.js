export const groups = {
  display: ['Display Assembly', 'Replaceable', 'A removable touchscreen and housing that can be replaced independently when damaged or upgraded for new display technology.'],
  slide: ['Sliding Mechanism', 'Serviceable', 'A concealed linear sliding system that allows the display to reveal or cover the controller.'],
  face: ['Controller Faceplate', 'Replaceable', 'A detachable control surface containing the physical gaming inputs.'],
  chassis: ['Permanent Chassis', 'Permanent', 'The lasting structural foundation of the console, intended to remain with its owner across multiple hardware generations.'],
  compute: ['Compute Cartridge', 'Upgradeable', 'A removable processing module containing the CPU, GPU, and RAM.'],
  battery: ['Battery Module', 'Replaceable', 'A replaceable power unit allowing worn batteries to be exchanged.'],
  storage: ['Storage Module', 'Upgradeable', 'A replaceable cartridge for expanding storage capacity.'],
  rear: ['Rear Panel', 'Serviceable', 'The removable cover that provides access to the internal modules.'],
};

export const timeline = [
  [2030, 'The beginning', 'The first FOREVER CONSOLE is assembled. Its story begins with a single chassis and a modular foundation.'],
  [2035, 'The first upgrade', 'A new compute cartridge and battery extend the console’s capabilities without replacing its original body.'],
  [2040, 'A new generation', 'Advances in processing, storage, and display technology become available as independent upgrades.'],
  [2045, 'Still yours', 'Fifteen years later, the same chassis remains. Its internal technology has changed, but its identity and history are preserved.'],
];

export const generationLabel = index => `GEN 0${index + 1}`;

export const technology = [
  ['chassis', 'A Permanent Foundation', 'The original chassis forms the lasting foundation of the console. Every future upgrade is designed to work around it.'],
  ['compute', 'Modular Computing', 'A replaceable compute cartridge allows new generations of processing technology to integrate with the existing device.'],
  ['battery', 'Renewable Power', 'A removable battery module allows power technology to improve and aging batteries to be replaced.'],
  ['storage', 'Adaptable Storage', 'An independent storage module makes capacity upgrades simple and accessible.'],
  ['display', 'Replaceable Display', 'A separately housed touchscreen allows repairs and future display upgrades while preserving the rest of the device.'],
  ['slide', 'Sliding Design', 'A concealed linear mechanism allows the display to slide over the physical controller, transitioning between compact and gaming configurations.'],
];
