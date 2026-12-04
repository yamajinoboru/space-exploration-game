// Canvas rendering: nebula wash, parallax stars, planets with their own faces,
// the relay station, beacons, ore fields, scan pulses and the Kestrel-9 herself.

import { WORLD } from './config.js';
import { mulberry32 } from './random.js';

function planetFace(ctx, body, time) {
  const { x, y, radius: r } = body;
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.1);
  glow.addColorStop(0, body.glow + '55'); glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, 7); ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r);
  g.addColorStop(0, body.colors[0]); g.addColorStop(0.6, body.colors[1]); g.addColorStop(1, body.colors[2]);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  // Surface marks from the planet's own seed: bands, craters or crystal facets.
  const rng = mulberry32(body.seed);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.globalAlpha = 0.22; ctx.fillStyle = body.colors[2];
  for (let i = 0; i < 5; i++) {
    const cy = y - r + rng() * r * 2;
    ctx.fillRect(x - r, cy, r * 2, 2 + rng() * 5);
  }
  ctx.globalAlpha = 0.3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(x - r + rng() * r * 2, y - r + rng() * r * 2, 2 + rng() * r * 0.16, 0, 7); ctx.fill();
  }
  ctx.restore();
  // Terminator: the night side falls away to black, with an aurora arc on ice worlds.
  const night = ctx.createLinearGradient(x - r, y, x + r, y);
  night.addColorStop(0.45, 'transparent'); night.addColorStop(1, 'rgba(2,4,14,0.55)');
  ctx.fillStyle = night; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  if (body.kind === 'ice') {
    ctx.strokeStyle = 'rgba(120,255,190,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r * 0.86, -2.4, -0.9); ctx.stroke();
  }
  if (body.kind === 'shattered') {
    ctx.strokeStyle = '#ffb37a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x - r * 0.5, y - r * 0.6); ctx.lineTo(x + r * 0.1, y); ctx.lineTo(x - r * 0.2, y + r * 0.7); ctx.stroke();
  }
  if (body.ring) {
    ctx.strokeStyle = '#ffd9ecaa'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.7, r * 0.5, -0.35, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#ffffff66'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.95, r * 0.58, -0.35, 0, 7); ctx.stroke();
  }
  for (let m = 0; m < body.moons; m++) {
    const a = time * 0.25 + m * 2.4;
    ctx.fillStyle = '#cfd6e4';
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 0.9, 4.5, 0, 7); ctx.fill();
  }
}

function drawStation(ctx, s, time) {
  ctx.save(); ctx.translate(s.x, s.y);
  const pulse = 1 + Math.sin(time * 2) * 0.06; ctx.scale(pulse, pulse);
  ctx.strokeStyle = '#8ef2ff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.stroke();
  ctx.rotate(time * 0.15);
  ctx.fillStyle = '#bfefff';
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.fillRect(22, -4, 20, 8); }
  ctx.rotate(-time * 0.15);
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill();
  ctx.restore();
}

function drawBeacon(ctx, b, time) {
  ctx.save(); ctx.translate(b.x, b.y);
  if (b.lit) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 46);
    g.addColorStop(0, '#ffe98a88'); g.addColorStop(1, 'transparent');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill();
  }
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = b.lit ? '#ffd94d' : '#5a6478';
  ctx.fillRect(-8, -8, 16, 16);
  ctx.restore();
  ctx.fillStyle = b.lit ? '#fff3b0' : '#39415a';
  ctx.beginPath(); ctx.arc(b.x, b.y, 4 + (b.lit ? Math.sin(time * 4) * 1.2 : 0), 0, 7); ctx.fill();
}

function drawAnomaly(ctx, a, time) {
  ctx.save(); ctx.translate(a.x, a.y);
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(178,132,255,${0.65 - i * 0.18})`; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, 10 + i * 9 + Math.sin(time * 1.6 + i) * 2.5, time * (0.2 + i * 0.1), time * (0.2 + i * 0.1) + 4.4); ctx.stroke();
  }
  ctx.fillStyle = '#e6d4ff'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
  ctx.restore();
}

function drawCluster(ctx, c) {
  for (const rock of c.rocks) {
    ctx.fillStyle = '#9a8a76';
    ctx.beginPath(); ctx.arc(c.x + rock.dx, c.y + rock.dy, rock.r, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9b797';
    ctx.beginPath(); ctx.arc(c.x + rock.dx - rock.r * 0.3, c.y + rock.dy - rock.r * 0.3, rock.r * 0.45, 0, 7); ctx.fill();
  }
  if (c.ore > 0) { ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(c.x, c.y, 3.5, 0, 7); ctx.fill(); }
}

function drawShip(ctx, ship, time) {
  ctx.save(); ctx.translate(ship.x, ship.y); ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const len = ship.boosting ? 30 : 19;
    const flame = ctx.createLinearGradient(-12, 0, -12 - len, 0);
    flame.addColorStop(0, '#fff3b0'); flame.addColorStop(0.4, '#ff9a3d'); flame.addColorStop(1, 'transparent');
    ctx.fillStyle = flame;
    ctx.beginPath(); ctx.moveTo(-11, -5); ctx.lineTo(-12 - len - Math.sin(time * 31) * 3, 0); ctx.lineTo(-11, 5); ctx.closePath(); ctx.fill();
  }
  // Kestrel silhouette: long nose, swept wings, amber cockpit.
  ctx.fillStyle = '#e8eef7';
  ctx.beginPath(); ctx.moveTo(17, 0); ctx.lineTo(-4, -6); ctx.lineTo(-13, -14); ctx.lineTo(-10, -3); ctx.lineTo(-10, 3); ctx.lineTo(-13, 14); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#57b6ff'; ctx.beginPath(); ctx.ellipse(6, 0, 5.5, 3.2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(-12, -2, 4, 4);
  ctx.restore();
}

function label(ctx, x, y, text, color = '#dfe9ff', size = 12) {
  ctx.font = `600 ${size}px system-ui, sans-serif`; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(3,8,20,0.65)';
  const w = ctx.measureText(text).width;
  ctx.fillRect(x - w / 2 - 5, y - size - 3, w + 10, size + 7);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}

export function drawWorld(ctx, state, viewW, viewH, time) {
  const { galaxy, ship, scan } = state;
  const camX = Math.min(WORLD.width - viewW, Math.max(0, ship.x - viewW / 2));
  const camY = Math.min(WORLD.height - viewH, Math.max(0, ship.y - viewH / 2));
  ctx.fillStyle = '#040814'; ctx.fillRect(0, 0, viewW, viewH);
  ctx.save(); ctx.translate(-camX, -camY);
  for (const n of galaxy.nebulae) {
    const g = ctx.createRadialGradient(n.x, n.y, 10, n.x, n.y, n.r);
    g.addColorStop(0, n.hue + '66'); g.addColorStop(1, 'transparent');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill();
  }
  for (const s of galaxy.stars) {
    ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * 1.4 + s.tw);
    ctx.fillStyle = s.layer ? '#ffffff' : '#aebfff';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Relit beacons join the Relay net: light-lines web them to Meridian Relay.
  ctx.strokeStyle = 'rgba(255,217,77,0.4)'; ctx.lineWidth = 1.6; ctx.setLineDash([7, 6]);
  for (const b of galaxy.beacons) if (b.lit) { ctx.beginPath(); ctx.moveTo(galaxy.station.x, galaxy.station.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  ctx.setLineDash([]);
  for (const c of galaxy.clusters) drawCluster(ctx, c);
  for (const a of galaxy.anomalies) drawAnomaly(ctx, a, time);
  for (const p of galaxy.planets) planetFace(ctx, p, time);
  drawStation(ctx, galaxy.station, time);
  for (const b of galaxy.beacons) drawBeacon(ctx, b, time);
  if (scan && scan.age < 1) {
    ctx.strokeStyle = `rgba(120,240,255,${1 - scan.age})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(ship.x, ship.y, scan.age * ship.scanRange, 0, 7); ctx.stroke();
    ctx.strokeStyle = `rgba(120,240,255,${0.35 * (1 - scan.age)})`;
    ctx.beginPath(); ctx.arc(ship.x, ship.y, ship.scanRange, 0, 7); ctx.stroke();
  }
  drawShip(ctx, ship, time);
  // Labels last so they sit over the art.
  for (const p of galaxy.planets) label(ctx, p.x, p.y - p.radius - 12, p.scanned ? `${p.name} · ${p.label}` : p.name, p.surveyed ? '#8dffb0' : '#dfe9ff');
  label(ctx, galaxy.station.x, galaxy.station.y - 52, `${galaxy.station.name} · dock (E)`, '#8ef2ff');
  for (const a of galaxy.anomalies) if (a.scanned) label(ctx, a.x, a.y - 34, a.name, '#d9bfff');
  for (const b of galaxy.beacons) label(ctx, b.x, b.y - 24, b.lit ? `${b.name} · LIT` : b.name, b.lit ? '#ffd94d' : '#8a94ad', 11);
  for (const c of galaxy.clusters) if (c.scanned) label(ctx, c.x, c.y - 62, `${c.name} · ore ${c.ore}`, '#ffd9a0', 11);
  ctx.restore();
  drawMinimap(ctx, state, viewW, viewH);
  return { camX, camY };
}

function drawMinimap(ctx, state, viewW, viewH) {
  const w = 168, h = 124, x = 12, y = viewH - h - 12;
  ctx.fillStyle = 'rgba(4,12,28,0.82)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2c4a7a'; ctx.strokeRect(x, y, w, h);
  const sx = w / WORLD.width, sy = h / WORLD.height;
  const dot = (bx, by, color, r = 2.5) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + bx * sx, y + by * sy, r, 0, 7); ctx.fill(); };
  for (const p of state.galaxy.planets) dot(p.x, p.y, p.surveyed ? '#57ff8a' : '#7ab8ff', 3);
  for (const b of state.galaxy.beacons) dot(b.x, b.y, b.lit ? '#ffd94d' : '#5a6478', 2.5);
  dot(state.galaxy.station.x, state.galaxy.station.y, '#8ef2ff', 3);
  dot(state.ship.x, state.ship.y, '#ffffff', 3.5);
  ctx.font = '600 10px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = '#9fc2ff';
  ctx.fillText('VEIL SECTOR CHART', x + 6, y + 13);
}
