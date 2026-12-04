// Galaxy generation: builds the Veil sector — planets, the relay station,
// anomalies, ore-bearing asteroid clusters and the five lost beacons.

import { WORLD, PLANET_KINDS, PLANET_NAMES, ANOMALY_NAMES, STATION_NAME } from './config.js';
import { mulberry32, range, intRange, pick, shuffle } from './random.js';

function farFromAll(x, y, placed, minDist) {
  return placed.every((p) => Math.hypot(p.x - x, p.y - y) >= minDist);
}

export function generateGalaxy(seed) {
  const rng = mulberry32(seed * 7919 + 17);
  const placed = [];
  const place = (minDist, tries = 60) => {
    for (let i = 0; i < tries; i++) {
      const x = range(rng, 190, WORLD.width - 190);
      const y = range(rng, 190, WORLD.height - 190);
      if (farFromAll(x, y, placed, minDist)) { const p = { x, y }; placed.push(p); return p; }
    }
    const p = { x: range(rng, 200, WORLD.width - 200), y: range(rng, 200, WORLD.height - 200) };
    placed.push(p); return p;
  };

  const stationPos = { x: WORLD.width / 2, y: WORLD.height / 2 };
  placed.push(stationPos);
  const station = { type: 'station', name: STATION_NAME, ...stationPos, radius: 34, scanned: true, surveyed: false };

  const names = shuffle(rng, PLANET_NAMES);
  const planets = PLANET_KINDS.map((def, i) => {
    const pos = place(430);
    return {
      type: 'planet', kind: def.kind, label: def.label, colors: def.colors, glow: def.glow,
      name: names[i], ...pos, radius: Math.round(range(rng, 34, 56)),
      ring: def.kind === 'ringed', moons: intRange(rng, 0, 2),
      scanned: false, surveyed: false, seed: intRange(rng, 1, 99999),
    };
  });

  const anomalies = shuffle(rng, ANOMALY_NAMES).slice(0, 5).map((name) => {
    const pos = place(360);
    return { type: 'anomaly', name, ...pos, radius: 26, scanned: false, surveyed: false, seed: intRange(rng, 1, 99999) };
  });

  const clusters = Array.from({ length: 7 }, (_, i) => {
    const pos = place(300);
    const rocks = Array.from({ length: intRange(rng, 5, 9) }, () => ({
      dx: range(rng, -52, 52), dy: range(rng, -42, 42), r: range(rng, 6, 17),
    }));
    return { type: 'cluster', name: `Ore Field ${String.fromCharCode(65 + i)}`, ...pos, radius: 58, rocks, ore: intRange(rng, 3, 6), scanned: false, surveyed: false };
  });

  const beacons = Array.from({ length: 5 }, (_, i) => {
    const pos = place(380);
    return { type: 'beacon', name: `Lost Beacon ${['I', 'II', 'III', 'IV', 'V'][i]}`, ...pos, radius: 15, lit: false, scanned: false, surveyed: false };
  });

  const stars = Array.from({ length: 340 }, () => ({
    x: range(rng, 0, WORLD.width), y: range(rng, 0, WORLD.height),
    r: range(rng, 0.5, 1.9), tw: range(rng, 0, Math.PI * 2), layer: rng() < 0.5 ? 0 : 1,
  }));

  const nebulae = Array.from({ length: 6 }, () => ({
    x: range(rng, 0, WORLD.width), y: range(rng, 0, WORLD.height),
    r: range(rng, 260, 520), hue: pick(rng, ['#27356e', '#3d205e', '#123f4d', '#4d1f3a']),
  }));

  return { station, planets, anomalies, clusters, beacons, stars, nebulae, all: [station, ...planets, ...anomalies, ...clusters, ...beacons] };
}

export function nearestBody(galaxy, x, y, maxDist) {
  let best = null; let bestD = maxDist;
  for (const b of galaxy.all) {
    const d = Math.hypot(b.x - x, b.y - y) - (b.radius || 0);
    if (d < bestD) { bestD = d; best = b; }
  }
  return best ? { body: best, dist: bestD } : null;
}
