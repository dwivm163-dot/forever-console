export const finishes = {
  faceplate: {
    original: { name: 'Original Lavender Gray', color: '#C3BBCD' },
    silver: { name: 'Silver Blue', color: '#AAB7C8' },
    smoky: { name: 'Smoky Purple', color: '#494253' },
    rose: { name: 'Dusty Rose', color: '#D2B4C9' },
  },
  controls: {
    charcoal: { name: 'Charcoal', color: '#303138' },
    lilac: { name: 'Pale Lilac', color: '#EFE8F6' },
    purple: { name: 'Deep Purple', color: '#5D4769' },
  },
};

const originalFinish = { faceplate: 'original', controls: 'charcoal' };

const original = {
  appearance: originalFinish,
  hardware: { compute: 0, battery: 0, storage: 0, display: 'Original touchscreen' },
};
const silver = { ...original, appearance: { faceplate: 'silver', controls: 'lilac' } };
const firstUpgrade = { ...silver, hardware: { ...silver.hardware, compute: 1, battery: 1 } };
const reconfigured = {
  appearance: { ...silver.appearance, faceplate: 'smoky' },
  hardware: { ...firstUpgrade.hardware, compute: 2, storage: 2, display: 'Upgraded touchscreen' },
};
const passedDown = {
  ...reconfigured,
  appearance: { faceplate: 'rose', controls: 'purple' },
  accessory: 'Woven wrist strap (archive entry only)',
};

export const demoRecord = {
  serial: 'FC-2030-0001',
  model: 'FOREVER CONSOLE',
  assembly: 2030,
  chassis: '01 / ORIGINAL',
  status: 'ACTIVE',
  recordedYear: 2045,
  owners: 3,
  events: [
    {
      year: 2030, title: 'Original assembly', owner: 'Owner 01',
      categories: ['Assembly'], snapshot: original,
      description: 'Owner 01 receives the original Forever Console with its satin lavender chassis, original touchscreen, and first-generation hardware.',
    },
    {
      year: 2033, title: 'Personalized', owner: 'Owner 01',
      categories: ['Personalization'], snapshot: silver,
      description: 'Owner 01 fits a Silver Blue faceplate and Pale Lilac controls. The chassis and original internal hardware stay in place.',
    },
    {
      year: 2035, title: 'First hardware upgrade', owner: 'Owner 01',
      categories: ['Hardware upgrade'], snapshot: firstUpgrade, highlights: ['compute', 'battery'],
      description: 'Owner 01 upgrades compute and battery from GEN 01 to GEN 02 and keeps the original chassis and finishes.',
    },
    {
      year: 2040, title: 'Reconfigured', owner: 'Owner 02',
      categories: ['Ownership transfer', 'Hardware upgrade', 'Personalization'],
      snapshot: reconfigured, highlights: ['compute', 'storage', 'display'],
      description: 'Owner 02 receives the console, advances compute to GEN 03 and storage from GEN 01 to GEN 03, upgrades the touchscreen, and fits a Smoky Purple faceplate.',
    },
    {
      year: 2042, title: 'Passed down', owner: 'Owner 03',
      categories: ['Ownership transfer'], snapshot: reconfigured,
      description: 'The console passes from Owner 02 to Owner 03 with the same hardware, finishes, and original chassis.',
    },
    {
      year: 2045, title: 'Still yours', owner: 'Owner 03',
      categories: ['Personalization'], snapshot: passedDown,
      description: 'Owner 03 chooses a Dusty Rose faceplate, Deep Purple controls, and a woven wrist strap. The upgraded hardware and original chassis remain with FC-2030-0001.',
    },
  ],
};
