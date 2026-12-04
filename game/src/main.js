// Aelion Drift — game loop and interaction rules.
// Fly the Kestrel-9, scan the Veil, survey what answers, mine ore, refit at
// Meridian Relay, and relight the five Lost Beacons before hull or fortune fails.

import { SHIP, GOAL, CONTROLS_TEXT } from './config.js';
import { generateGalaxy, nearestBody } from './galaxy.js';
import { createShip, stepShip, damageShip } from './ship.js';
import { discoveryFor, beaconDiscovery, oreYield } from './discoveries.js';
import { createUpgradeState, buyUpgrade, buyRefuel, buyRepair, sellOre, upgradeDef } from './upgrades.js';
import { createInput } from './input.js';
import { drawWorld } from './render.js';
import { createHud } from './hud.js';
import { parseShotMode, stageShot } from './shots.js';
import * as sfx from './audio.js';

const { shot, seed } = parseShotMode(window.location);
const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const hud = createHud(document);

const state = {
  galaxy: generateGalaxy(seed),
  ship: createShip(),
  upgrades: createUpgradeState(),
  discoveries: [], beaconsLit: 0, scan: null, day: 1, elapsed: 0,
  phase: 'title', docked: false, endStats: null,
};
state.ship.docked = false;

const input = createInput(window);

function logStart() {
  hud.log('EXPEDITION OPEN', 'Chart the Veil: relight the 5 Lost Beacons. Survey planets, trade ore, refit at Meridian Relay.', '');
  hud.log('ORDERS', CONTROLS_TEXT, '');
}

function startGame() {
  if (state.phase === 'play') return;
  state.phase = 'play'; hud.hideOverlay(); sfx.ensureAudio();
}

function endGame(won, reason) {
  state.phase = won ? 'won' : 'lost';
  state.endStats = { won, reason, finds: state.discoveries.length, data: state.ship.data, beacons: state.beaconsLit, day: state.day };
  const s = state.endStats;
  hud.showOverlay(`<div class="card"><h1>${won ? 'THE VEIL IS CHARTED' : 'THE KESTREL-9 IS LOST'}</h1>
    <p>${reason}</p>
    <div class="stats"><span>Discoveries <b>${s.finds}</b></span><span>Beacons lit <b>${s.beacons} / ${GOAL.beacons}</b></span><span>Data <b>${s.data}</b></span><span>Days <b>${s.day}</b></span></div>
    <p class="hint">Press ENTER or click to fly a new sector</p></div>`);
}

function doScan() {
  const ship = state.ship;
  if (ship.scanTimer > 0 || ship.fuel < SHIP.scanCost) { if (ship.fuel < SHIP.scanCost) sfx.playError(); return; }
  ship.fuel -= SHIP.scanCost; ship.scanTimer = SHIP.scanCooldown;
  state.scan = { age: 0 }; sfx.playScan();
  let found = 0;
  for (const b of state.galaxy.all) {
    if (!b.scanned && Math.hypot(b.x - ship.x, b.y - ship.y) <= ship.scanRange + (b.radius || 0)) {
      b.scanned = true; found++;
      hud.log('SCAN CONTACT', `${b.name}${b.label ? ' — ' + b.label : ''} marked on the chart. Close in and press E to survey.`, '');
    }
  }
  if (!found) hud.log('SCAN PULSE', 'The pulse returns only starlight. Fly further into the Veil.', '');
}

function doInteract() {
  const ship = state.ship;
  const near = nearestBody(state.galaxy, ship.x, ship.y, 78);
  if (state.docked) { undock(); return; }
  if (!near) return;
  const b = near.body;
  if (b.type === 'station') { dock(); return; }
  if (b.type === 'beacon') {
    if (b.lit) { hud.log('BEACON', `${b.name} already burns on the Relay net.`, ''); return; }
    b.lit = true; b.scanned = true; state.beaconsLit++;
    const d = beaconDiscovery(state.beaconsLit - 1);
    state.discoveries.push(d); ship.data += d.data; ship.credits += d.credits; sfx.playBeacon();
    hud.log(`BEACON LIT ${state.beaconsLit}/${GOAL.beacons} — ${d.title}`, d.text, 'good');
    if (state.beaconsLit >= GOAL.beacons) endGame(true, 'All five Lost Beacons burn again. The Veil is charted, its routes open, and the Kestrel-9 comes home famous.');
    return;
  }
  if (b.type === 'cluster') {
    if (b.ore <= 0) { hud.log('ORE FIELD', `${b.name} is picked clean.`, ''); return; }
    const room = ship.cargoMax - ship.ore;
    if (room <= 0) { hud.log('CARGO FULL', 'Sell ore at Meridian Relay before mining more.', ''); sfx.playError(); return; }
    const got = Math.min(room, b.ore, oreYield(b)); b.ore -= got; ship.ore += got; b.scanned = true; sfx.playCoin();
    hud.log('MINED', `+${got} ore from ${b.name}. Cargo ${ship.ore}/${ship.cargoMax}. The Relay pays 14 cr per unit.`, 'good');
    return;
  }
  // Planet or anomaly survey.
  if (b.surveyed) { hud.log('SURVEYED', `${b.name} is already in the log. Its secrets are spent.`, ''); return; }
  b.scanned = true; b.surveyed = true;
  const d = discoveryFor(b); state.discoveries.push(d);
  ship.data += d.data; ship.credits += d.credits; sfx.playDiscovery();
  hud.log(`DISCOVERY — ${d.title}`, `${b.name}: ${d.text} (+${d.data} data, +${d.credits} cr)`, 'find');
  if (d.beaconHint) hud.log('CHART NOTE', 'The statues\u2019 shadows give a bearing: a Lost Beacon waits beyond the next uncharted planet.', 'find');
}

function dock() {
  state.docked = true; state.ship.docked = true; sfx.playDock();
  hud.log('DOCKED', 'Meridian Relay clamps take the Kestrel-9. Refit bay open.', '');
  hud.showStation({ ship: state.ship, upgrades: state.upgrades }, stationAction);
}
function undock() {
  state.docked = false; state.ship.docked = false; hud.hideStation();
  hud.log('UNDOCKED', 'Kestrel-9 clears the Relay ring. The Veil waits.', '');
}
function stationAction(act) {
  const ship = state.ship;
  if (act === 'leave') { undock(); return; }
  if (act === 'refuel' && buyRefuel(ship)) hud.log('REFUELLED', 'Tanks topped to full at the Relay.', 'good');
  else if (act === 'repair' && buyRepair(ship)) hud.log('REPAIRED', 'Hull restored to full at the Relay.', 'good');
  else if (act === 'sell') { const g = sellOre(ship); if (g) { hud.log('ORE SOLD', `Cargo sold for ${g} cr.`, 'good'); sfx.playCoin(); } }
  else if (act.startsWith('up:')) { const id = act.slice(3); if (buyUpgrade(ship, state.upgrades, id)) hud.log('REFIT', `${upgradeDef(id).name} fitted. ${upgradeDef(id).desc}.`, 'good'); }
  hud.showStation({ ship: state.ship, upgrades: state.upgrades }, stationAction);
  hud.update(hudState());
}
function hudState() { return { ship: state.ship, beaconsLit: state.beaconsLit, discoveryCount: state.discoveries.length, day: state.day }; }

function collisions(dt) {
  const ship = state.ship;
  for (const c of state.galaxy.clusters) {
    for (const rock of c.rocks) {
      const d = Math.hypot(ship.x - (c.x + rock.dx), ship.y - (c.y + rock.dy));
      if (d < rock.r + SHIP.radius - 2) {
        if (damageShip(ship, 9 * dt * 4)) { endGame(false, 'An ore field tore the hull open among the rocks. The Veil keeps its chart unfinished.'); return; }
        ship.vx *= -0.35; ship.vy *= -0.35;
      }
    }
  }
  if (ship.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 4) {
    hud.log('DRIFTING', 'Out of fuel and barely moving. The Relay sells fuel — reach it on momentum, or restart the sector.', '');
    ship.fuel = 0;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const time = now / 1000;
  if (state.phase === 'play' && !state.docked) {
    state.elapsed += dt; state.day = 1 + Math.floor(state.elapsed / 75);
    stepShip(state.ship, input.thrustVector(), dt);
    if (state.scan) { state.scan.age += dt / 0.9; if (state.scan.age >= 1) state.scan = null; }
    if (input.take('scan')) doScan();
    if (input.take('interact')) doInteract();
    const digit = input.takeDigit();
    collisions(dt);
    const near = nearestBody(state.galaxy, state.ship.x, state.ship.y, 78);
    hud.setPrompt(near ? promptFor(near.body) : (state.ship.fuel < 20 ? 'FUEL LOW — Meridian Relay (centre of the chart) sells fuel.' : ''));
    void digit;
  } else if (state.docked) {
    if (input.take('interact')) undock();
    const n = input.takeDigit();
    if (n >= 1 && n <= 4) stationAction('up:' + ['tank', 'scanner', 'plating', 'engine'][n - 1]);
    if (n === 5) stationAction('refuel');
    if (n === 6) stationAction('repair');
  } else {
    if (input.take('confirm')) { if (state.phase === 'title') startGame(); else location.reload(); }
  }
  if (input.take('mute')) sfx.toggleMute();
  hud.update(hudState());
  drawWorld(ctx, state, canvas.width, canvas.height, time);
  requestAnimationFrame(frame);
}

function promptFor(b) {
  if (b.type === 'station') return 'E — Dock at Meridian Relay (fuel · repairs · refits)';
  if (b.type === 'beacon') return b.lit ? `${b.name} — lit` : `E — Relight ${b.name}`;
  if (b.type === 'cluster') return b.ore > 0 ? `E — Mine ${b.name} (${b.ore} ore left)` : `${b.name} — depleted`;
  return b.surveyed ? `${b.name} — surveyed` : `E — Survey ${b.name}`;
}

canvas.addEventListener('pointerdown', () => { if (state.phase === 'title') startGame(); else if (state.phase === 'won' || state.phase === 'lost') location.reload(); sfx.ensureAudio(); });
document.querySelector('#overlay').addEventListener('click', () => { if (state.phase === 'title') startGame(); else if (state.phase !== 'play') location.reload(); });
window.addEventListener('keydown', (e) => { if (e.code === 'Enter' && state.phase === 'title') startGame(); });

// Boot: title overlay unless a shot mode stages another scene.
if (shot) { stageShot(state, shot, hud); if (shot !== 'start') hud.hideOverlay(); else showTitle(); if (shot === 'end') endGame(true, 'All five Lost Beacons burn again. The Veil is charted, its routes open, and the Kestrel-9 comes home famous.'); }
else showTitle();
logStart();
if (shot === 'play' || shot === 'scan') { /* staged logs already written by stageShot */ }
requestAnimationFrame(frame);

function showTitle() {
  state.phase = 'title';
  hud.showOverlay(`<div class="card"><div class="kicker">A SURVEY OF THE VEIL SECTOR</div><h1>AELION DRIFT</h1>
  <p>You captain the survey cutter <b>Kestrel-9</b>. Five Lost Beacons have gone dark across the Veil — relight them all. Scan planets and anomalies, write their discoveries into the log, mine ore, sell it at <b>Meridian Relay</b>, and spend the credits on fuel, plating and a longer scanner.</p>
  <p class="controls">${CONTROLS_TEXT}</p><p class="hint">Click or press ENTER to launch</p></div>`);
}
