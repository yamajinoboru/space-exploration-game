// Screenshot staging: ?shot=start|play|scan|end&seed=N freezes a real game
// state the maker can photograph — title, mid-survey, scan-and-station, finale.

import { discoveryFor } from './discoveries.js';

export function parseShotMode(location) {
  const q = new URLSearchParams(location.search);
  return { shot: q.get('shot'), seed: Number(q.get('seed') || 7) || 7 };
}

function moveShipNear(state, body, dx = 120, dy = 60) {
  state.ship.x = body.x + dx; state.ship.y = body.y + dy;
  state.ship.vx = 14; state.ship.vy = -6;
  state.ship.angle = Math.atan2(-dy, -dx);
}

export function stageShot(state, mode, hud) {
  const g = state.galaxy;
  if (mode === 'start') { state.phase = 'title'; return; }
  state.phase = 'play';
  if (mode === 'play') {
    const p = g.planets[0];
    p.scanned = true; p.surveyed = true;
    const d = discoveryFor(p);
    state.discoveries.push(d); state.ship.data += d.data; state.ship.credits += d.credits;
    hud.log(`DISCOVERY — ${d.title}`, `${p.name}: ${d.text}`, 'find');
    const near = g.planets[3]; near.scanned = true;
    moveShipNear(state, near, 150, 90);
    state.ship.thrusting = true; state.ship.fuel = 78;
    hud.log('SURVEY COMPLETE', `${p.name} charted. +${d.data} data, +${d.credits} cr.`, 'good');
    hud.log('DEPARTURE', 'Kestrel-9 undocked from Meridian Relay. The Veil is uncharted beyond the first buoy.', '');
  }
  if (mode === 'scan') {
    const p = g.planets[1]; p.scanned = true; p.surveyed = true;
    const d = discoveryFor(p); state.discoveries.push(d);
    state.ship.data += d.data + 4; state.ship.credits += d.credits + 30; state.ship.ore = 5;
    const b = g.beacons[0]; b.lit = true; b.scanned = true; state.beaconsLit = 1;
    const a = g.anomalies[0]; a.scanned = true;
    const c = g.clusters[0]; c.scanned = true;
    moveShipNear(state, g.station, 170, 110);
    state.ship.fuel = 54; state.ship.hull = 86;
    state.scan = { age: 0.45 };
    hud.log('BEACON LIT — Lost Beacon I', 'The beacon joins the Relay net. 1 of 5 — the chart sharpens.', 'good');
    hud.log(`DISCOVERY — ${d.title}`, `${p.name}: ${d.text}`, 'find');
    hud.log('SCAN PULSE', `${a.name} and ${c.name} answered the pulse. Ore field marked on the chart.`, '');
    hud.log('CARGO', 'Mined 5 ore from Ore Field A. Meridian Relay buys at 14 cr each.', '');
  }
  if (mode === 'end') {
    for (const b of g.beacons) { b.lit = true; b.scanned = true; }
    state.beaconsLit = 5;
    for (const p of g.planets.slice(0, 6)) { p.scanned = true; p.surveyed = true; const d = discoveryFor(p); state.discoveries.push(d); state.ship.data += d.data; }
    state.ship.credits = 212; state.ship.fuel = 63; state.ship.hull = 92;
    moveShipNear(state, g.station, 130, 80);
    state.phase = 'won';
    hud.log('VEIL CHARTED', 'All five Lost Beacons burn again. Meridian Relay confirms: the sector is open.', 'good');
  }
}
