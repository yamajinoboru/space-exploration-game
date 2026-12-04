// Keyboard and mouse state: held keys become a thrust vector, taps become actions.

export function createInput(target) {
  const held = new Set();
  const tapped = new Set();
  const keyMap = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'boost', ShiftRight: 'boost' };
  const tapMap = { Space: 'scan', KeyE: 'interact', Enter: 'confirm', KeyM: 'mute' };

  target.addEventListener('keydown', (e) => {
    if (keyMap[e.code]) { held.add(keyMap[e.code]); e.preventDefault(); }
    if (tapMap[e.code] && !e.repeat) { tapped.add(tapMap[e.code]); e.preventDefault(); }
    if (e.code.startsWith('Digit')) tapped.add('digit' + e.code.slice(5));
  });
  target.addEventListener('keyup', (e) => { if (keyMap[e.code]) held.delete(keyMap[e.code]); });
  target.addEventListener('blur', () => held.clear());

  return {
    thrustVector() {
      return {
        x: (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0),
        y: (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0),
        boost: held.has('boost'),
      };
    },
    take(action) { const had = tapped.has(action); tapped.delete(action); return had; },
    takeDigit() {
      for (let n = 1; n <= 6; n++) if (this.take('digit' + n)) return n;
      return 0;
    },
    clear() { tapped.clear(); },
  };
}
