// Aelion Drift — tuning constants, name pools and balance for the Veil sector.
// Everything the other modules need to agree on lives here and nowhere else.

export const WORLD = { width: 3400, height: 2500 };
export const VIEW = { width: 900, height: 800 };

export const SHIP = {
  thrust: 150, boostMult: 2.1, turnRate: 3.4, damping: 0.35,
  maxSpeed: 265, boostMaxSpeed: 430, radius: 13,
  fuelMax: 100, fuelPerThrust: 1.55, fuelPerBoost: 3.4,
  hullMax: 100, scanRange: 235, scanCooldown: 1.1, scanCost: 1.2,
};

export const GOAL = { beacons: 5, discoveriesForWinNote: 10 };

export const PLANET_KINDS = [
  { kind: 'ocean', label: 'Ocean world', colors: ['#7fd4ff', '#1c6fb8', '#0a3d75'], glow: '#57b6ff' },
  { kind: 'ember', label: 'Ember world', colors: ['#ffb37a', '#e25822', '#6e1f08'], glow: '#ff8a4d' },
  { kind: 'crystal', label: 'Crystal world', colors: ['#e8c9ff', '#8a5fd6', '#3d1f75'], glow: '#c79bff' },
  { kind: 'verdant', label: 'Verdant world', colors: ['#aef2b0', '#2f9e5f', '#0f5c33'], glow: '#7ce495' },
  { kind: 'ice', label: 'Ice world', colors: ['#ffffff', '#a9d8e8', '#4d7fa3'], glow: '#cfeeff' },
  { kind: 'desert', label: 'Desert world', colors: ['#ffe3a3', '#d19a3f', '#7a5214'], glow: '#ffd97a' },
  { kind: 'fungal', label: 'Fungal world', colors: ['#c6ffb8', '#57b84d', '#175c2e'], glow: '#9dff8a' },
  { kind: 'ringed', label: 'Ringed giant', colors: ['#ffd9ec', '#c97ab8', '#5c2a75'], glow: '#ffb3dd' },
  { kind: 'shattered', label: 'Shattered world', colors: ['#d8d8e0', '#7a7a8c', '#2e2e3d'], glow: '#b8b8cc' },
];

export const PLANET_NAMES = [
  'Aelion Prime', 'Thessa', 'Ondine', 'Kharum', 'Vesperine',
  'Loom', 'Saffra', 'Nix Hollow', 'Auriga Minor',
];

export const ANOMALY_NAMES = [
  'The Listening Reef', 'Graveyard of Sails', 'The Glass Choir',
  'Whisper Nebula', 'The Ninth Bell', 'Cartographer\u2019s Grave',
];

export const STATION_NAME = 'Meridian Relay';

export const UPGRADE_DEFS = [
  { id: 'tank', name: 'Extended Tank', desc: '+40 max fuel', cost: 90, max: 2 },
  { id: 'scanner', name: 'Longwave Scanner', desc: '+70 scan range', cost: 110, max: 2 },
  { id: 'plating', name: 'Ablative Plating', desc: '+40 max hull, repair 25', cost: 100, max: 2 },
  { id: 'engine', name: 'Ion Sail Engine', desc: 'Thrust uses 35% less fuel', cost: 130, max: 1 },
];

export const CONTROLS_TEXT =
  'W A S D / Arrows — thrust & drift · SHIFT — boost · SPACE — scan pulse · E — survey / mine / dock / light beacon · Mouse — click station offers';
