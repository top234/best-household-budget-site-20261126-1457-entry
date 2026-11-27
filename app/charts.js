// HearthLedger charts — tiny hand-rolled canvas drawing, no library.
//
// Only one chart is needed: a donut of spending by category. It is drawn
// with plain arcs, scaled for the device pixel ratio so it stays sharp on
// retina screens, and the HTML legend beside it (built in views.js) carries
// the accessible text — the canvas itself is decorative.

// Fixed palette, in category order. Warm, earthy tones that sit well on the
// cream background and stay distinguishable next to each other.
export const PALETTE = [
  '#1e5c46', // deep green
  '#c96f4a', // terracotta
  '#d9a441', // ochre
  '#5b8c5a', // sage
  '#7a5c8f', // plum
  '#3e7ca6', // slate blue
  '#b5542d', // rust
  '#8a9a3b', // olive
  '#c2517a', // rose
  '#4f7d74', // teal
  '#946b2d', // bronze
];

export function colorFor(index) {
  return PALETTE[index % PALETTE.length];
}

// Draw one arc segment of the donut ring.
function arc(ctx, cx, cy, rOuter, rInner, start, end, color) {
  ctx.beginPath();
  ctx.arc(cx, cy, rOuter, start, end);
  ctx.arc(cx, cy, rInner, end, start, true);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

// drawDonut(canvas, slices)
//   slices: [{ label, value, color }] — values are amounts; the function
//   works out the proportions itself. A thin cream gap separates slices,
//   and the centre shows the total when centerLabel lines are provided.
export function drawDonut(canvas, slices, centerLines = []) {
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const cssSize = 260;
  const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
  canvas.width = Math.round(cssSize * dpr);
  canvas.height = Math.round(cssSize * dpr);
  canvas.style.width = cssSize + 'px';
  canvas.style.height = cssSize + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssSize, cssSize);

  const total = slices.reduce((sum, s) => sum + Math.max(0, s.value), 0);
  const cx = cssSize / 2;
  const cy = cssSize / 2;
  const rOuter = cssSize / 2 - 6;
  const rInner = rOuter * 0.62;

  if (total <= 0) {
    // Nothing to show: draw a quiet empty ring rather than a blank box.
    arc(ctx, cx, cy, rOuter, rInner, 0, Math.PI * 2, '#e5ddcb');
  } else {
    let angle = -Math.PI / 2; // start at the top
    const gap = slices.length > 1 ? 0.02 : 0;
    for (const slice of slices) {
      const sweep = (Math.max(0, slice.value) / total) * Math.PI * 2;
      if (sweep > 0) {
        arc(ctx, cx, cy, rOuter, rInner, angle, angle + Math.max(0, sweep - gap), slice.color);
      }
      angle += sweep;
    }
  }

  // Centre text: total spent and a small caption, set by the caller.
  if (centerLines.length > 0) {
    ctx.fillStyle = '#24302a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 26px -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(centerLines[0], cx, cy - 12);
    if (centerLines[1]) {
      ctx.font = '500 12px -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
      ctx.fillStyle = '#5d6d63';
      ctx.fillText(centerLines[1], cx, cy + 16);
    }
  }
}
