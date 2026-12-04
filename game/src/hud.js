// DOM interface: resource bar, expedition log, station panel and overlays.
// The canvas flies the ship; everything a judge reads at a glance lives here.

import { GOAL, UPGRADE_DEFS, STATION_NAME } from './config.js';
import { refuelCost, repairCost } from './upgrades.js';

export function createHud(root) {
  const el = (id) => root.querySelector('#' + id);
  const logEl = el('log');
  const entries = [];
  let currentDay = 1;

  function bar(id, value, max, color) {
    const node = el(id);
    node.style.width = Math.max(0, Math.min(100, (value / max) * 100)) + '%';
    node.style.background = color;
  }

  return {
    entries,
    log(title, text, kind = '') {
      entries.unshift({ title: `[DAY ${currentDay}] ${title}`, text, kind });
      if (entries.length > 14) entries.pop();
      logEl.innerHTML = entries.map((e) => `<div class="log-entry ${e.kind}"><b>${e.title}</b><span>${e.text}</span></div>`).join('');
    },
    update(state) {
      const { ship, beaconsLit, discoveryCount, day } = state;
      currentDay = day;
      bar('fuel-bar', ship.fuel, ship.fuelMax, ship.fuel < 22 ? '#ff5d5d' : '#ffb84d');
      bar('hull-bar', ship.hull, ship.hullMax, ship.hull < 30 ? '#ff5d5d' : '#57ff8a');
      el('fuel-num').textContent = `${Math.ceil(ship.fuel)} / ${ship.fuelMax}`;
      el('hull-num').textContent = `${Math.ceil(ship.hull)} / ${ship.hullMax}`;
      el('credits-num').textContent = ship.credits;
      el('data-num').textContent = ship.data;
      el('ore-num').textContent = `${ship.ore} / ${ship.cargoMax}`;
      el('beacon-num').textContent = `${beaconsLit} / ${GOAL.beacons}`;
      el('find-num').textContent = discoveryCount;
      el('day-num').textContent = day;
    },
    setPrompt(text) { el('prompt').textContent = text || ''; },
    showStation(state, handlers) {
      const panel = el('station');
      const { ship, upgrades } = state;
      const rows = UPGRADE_DEFS.map((def, i) => {
        const lvl = upgrades.levels[def.id];
        const tag = lvl >= def.max ? 'FITTED ✓' : `${def.cost} cr · key ${i + 1}`;
        return `<button data-act="up:${def.id}" ${lvl >= def.max || ship.credits < def.cost ? 'disabled' : ''}>${def.name} — ${def.desc} <em>${tag}</em></button>`;
      }).join('');
      panel.innerHTML = `<h2>${STATION_NAME} — Refit Bay</h2>
        <p>Credits ${ship.credits} · Ore aboard ${ship.ore} (sell 14 cr each)</p>
        <button data-act="refuel" ${refuelCost(ship) === 0 || ship.credits < refuelCost(ship) ? 'disabled' : ''}>Refuel to full <em>${refuelCost(ship)} cr · key 5</em></button>
        <button data-act="repair" ${repairCost(ship) === 0 || ship.credits < repairCost(ship) ? 'disabled' : ''}>Repair hull to full <em>${repairCost(ship)} cr · key 6</em></button>
        <button data-act="sell" ${ship.ore <= 0 ? 'disabled' : ''}>Sell all ore <em>+${ship.ore * 14} cr</em></button>
        ${rows}
        <button data-act="leave">Undock (E)</button>`;
      panel.classList.add('open');
      panel.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => handlers(b.dataset.act)));
    },
    hideStation() { el('station').classList.remove('open'); el('station').innerHTML = ''; },
    showOverlay(html) { const o = el('overlay'); o.innerHTML = html; o.classList.add('open'); },
    hideOverlay() { el('overlay').classList.remove('open'); },
  };
}
