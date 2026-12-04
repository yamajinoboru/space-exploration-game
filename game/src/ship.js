// The survey cutter Kestrel-9: position, drift physics and resource tanks.

import { SHIP, WORLD } from './config.js';

export function createShip() {
  return {
    x: WORLD.width / 2, y: WORLD.height / 2 + 130, vx: 0, vy: 0, angle: -Math.PI / 2,
    fuel: SHIP.fuelMax, fuelMax: SHIP.fuelMax,
    hull: SHIP.hullMax, hullMax: SHIP.hullMax,
    credits: 45, data: 0, ore: 0, cargoMax: 12,
    scanRange: SHIP.scanRange, scanTimer: 0, thrusting: false, boosting: false,
    fuelEfficiency: 1, docked: false,
  };
}

// stepShip advances one fixed step. Input is {x, y, boost} in ship-relative thrust axes.
export function stepShip(ship, input, dt) {
  ship.scanTimer = Math.max(0, ship.scanTimer - dt);
  const boost = input.boost && ship.fuel > 0.5;
  ship.boosting = boost;
  const hasThrust = (input.x !== 0 || input.y !== 0) && ship.fuel > 0;
  ship.thrusting = hasThrust;
  if (hasThrust) {
    const len = Math.hypot(input.x, input.y) || 1;
    const power = SHIP.thrust * (boost ? SHIP.boostMult : 1);
    ship.vx += (input.x / len) * power * dt;
    ship.vy += (input.y / len) * power * dt;
    ship.angle = Math.atan2(input.y, input.x);
    const burn = (boost ? SHIP.fuelPerBoost : SHIP.fuelPerThrust) * ship.fuelEfficiency * dt;
    ship.fuel = Math.max(0, ship.fuel - burn);
  }
  const damp = Math.exp(-SHIP.damping * dt);
  ship.vx *= damp; ship.vy *= damp;
  const speed = Math.hypot(ship.vx, ship.vy);
  const cap = boost ? SHIP.boostMaxSpeed : SHIP.maxSpeed;
  if (speed > cap) { ship.vx = (ship.vx / speed) * cap; ship.vy = (ship.vy / speed) * cap; }
  ship.x += ship.vx * dt; ship.y += ship.vy * dt;
  // The Veil's edge: a soft turn-around field instead of a hard wall.
  ship.x = Math.min(WORLD.width - 30, Math.max(30, ship.x));
  ship.y = Math.min(WORLD.height - 30, Math.max(30, ship.y));
  return ship;
}

export function damageShip(ship, amount) {
  ship.hull = Math.max(0, ship.hull - amount);
  return ship.hull <= 0;
}
