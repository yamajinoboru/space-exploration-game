// Discovery writing: every planet and anomaly hides one find. A scan reveals
// where to look; a close survey writes the find into the expedition log and
// pays out data, credits or a twist that changes the next decision.

import { mulberry32, pick, intRange } from './random.js';

const PLANET_FINDS = [
  { title: 'Singing dunes', text: 'Wind over crystal sand plays a chord that repeats every 41 seconds. Recorded for the archive.', data: 2, credits: 12 },
  { title: 'A forest that walks', text: 'Rooted giants migrate a metre a day toward the dawn. The crew names the tallest one Ambassador.', data: 3, credits: 8 },
  { title: 'Tide-locked ruins', text: 'Stone gates open only at high tide. Inside: a star chart older than the Relay itself.', data: 4, credits: 20 },
  { title: 'Glass rain', text: 'Molten droplets freeze mid-fall into lenses. One lens shows the sector as it was 900 years ago.', data: 3, credits: 16 },
  { title: 'The patient lighthouse', text: 'An unmanned beacon still sweeps the dark, waiting for ships that stopped coming centuries ago.', data: 2, credits: 24 },
  { title: 'Whale-song in the ice', text: 'Something vast sings under the frozen sea, answering our ping note for note.', data: 4, credits: 10 },
  { title: 'A garden of statues', text: 'Figures face the same star. Their shadows point to a Lost Beacon bearing.', data: 3, credits: 14, beaconHint: true },
  { title: 'Rivers that flow uphill', text: 'A magnetic river climbs its own canyon. Bottled samples hum near iron.', data: 2, credits: 18 },
  { title: 'Ember orchards', text: 'Trees fruit with warm, glowing pods. Edible, says the scanner. Delicious, says the cook.', data: 2, credits: 22 },
];

const ANOMALY_FINDS = [
  { title: 'A message in a dead channel', text: 'Decoded: coordinates and one word — "underneath". Data cores recovered from the wreck field.', data: 5, credits: 15 },
  { title: 'Time runs thick here', text: 'Clocks aboard disagree by nine minutes. The effect fades; the samples do not.', data: 5, credits: 12 },
  { title: 'The choir answers', text: 'Our scan pulse came back harmonised, a fifth higher. Something out there is listening politely.', data: 6, credits: 9 },
  { title: 'A sail with no ship', text: 'A solar sail, kilometres wide, still tacking against a wind from a star that no longer exists.', data: 4, credits: 26 },
  { title: 'The bell tolls once', text: 'At closest approach every loose object aboard rang like a bell. Hull sang back.', data: 4, credits: 18 },
];

export function discoveryFor(body) {
  const rng = mulberry32(body.seed || 1);
  if (body.type === 'planet') return { ...pick(rng, PLANET_FINDS), place: body.name };
  if (body.type === 'anomaly') return { ...pick(rng, ANOMALY_FINDS), place: body.name };
  return null;
}

export function beaconDiscovery(index) {
  return {
    title: `Lost Beacon ${['I', 'II', 'III', 'IV', 'V'][index]} relit`,
    text: 'The beacon wakes, adds its voice to the Relay net, and the Veil\u2019s chart sharpens around it.',
    data: 3, credits: 30, place: `Lost Beacon ${['I', 'II', 'III', 'IV', 'V'][index]}`,
  };
}

export function oreYield(cluster) {
  const rng = mulberry32(cluster.x * 31 + cluster.y);
  return intRange(rng, 2, 4);
}
