// Mouse and keyboard input. Screens register hit rectangles each frame;
// this module resolves a click to the topmost one and forwards it, and
// maps keys (1-9 play/select, E/Enter end turn, Esc cancel, M mute).
export function attachInput(canvas, ui, dispatch) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }
  canvas.addEventListener('mousemove', (event) => {
    ui.mouse = toGameCoords(event);
  });
  canvas.addEventListener('click', (event) => {
    const p = toGameCoords(event);
    ui.mouse = p;
    for (let i = ui.hits.length - 1; i >= 0; i--) {
      const h = ui.hits[i];
      if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
        dispatch(h.action, h);
        return;
      }
    }
    dispatch('background', {});
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (/^[1-9]$/.test(key)) dispatch('key-card', { index: Number(key) - 1 });
    else if (key === 'e' || key === 'enter' || key === ' ') { event.preventDefault(); dispatch('key-endturn', {}); }
    else if (key === 'escape') dispatch('key-cancel', {});
    else if (key === 'm') dispatch('key-mute', {});
  });
}
