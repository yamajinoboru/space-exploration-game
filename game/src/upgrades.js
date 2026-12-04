// Meridian Relay refit bay: what credits buy, and how a purchase changes the ship.

import { UPGRADE_DEFS } from './config.js';

export function createUpgradeState() {
  const levels = {};
  for (const def of UPGRADE_DEFS) levels[def.id] = 0;
  return { levels };
}

export function upgradeDef(id) { return UPGRADE_DEFS.find((d) => d.id === id); }

export function canAfford(ship, state, id) {
  const def = upgradeDef(id);
  return def && state.levels[id] < def.max && ship.credits >= def.cost;
}

export function buyUpgrade(ship, state, id) {
  const def = upgradeDef(id);
  if (!def || state.levels[id] >= def.max || ship.credits < def.cost) return false;
  ship.credits -= def.cost;
  state.levels[id] += 1;
  if (id === 'tank') { ship.fuelMax += 40; ship.fuel += 40; }
  if (id === 'scanner') { ship.scanRange += 70; }
  if (id === 'plating') { ship.hullMax += 40; ship.hull = Math.min(ship.hullMax, ship.hull + 25); }
  if (id === 'engine') { ship.fuelEfficiency = 0.65; }
  return true;
}

export function refuelCost(ship) { return Math.ceil(ship.fuelMax - ship.fuel) > 0 ? Math.max(4, Math.round((ship.fuelMax - ship.fuel) * 0.35)) : 0; }
export function repairCost(ship) { return ship.hull < ship.hullMax ? Math.max(4, Math.round((ship.hullMax - ship.hull) * 0.5)) : 0; }

export function buyRefuel(ship) {
  const cost = refuelCost(ship);
  if (cost === 0 || ship.credits < cost) return false;
  ship.credits -= cost; ship.fuel = ship.fuelMax; return true;
}

export function buyRepair(ship) {
  const cost = repairCost(ship);
  if (cost === 0 || ship.credits < cost) return false;
  ship.credits -= cost; ship.hull = ship.hullMax; return true;
}

export function sellOre(ship) {
  if (ship.ore <= 0) return 0;
  const gain = ship.ore * 14; ship.credits += gain; ship.ore = 0; return gain;
}
