/**
 * Channel DNA · the house look shared by every character segment.
 *
 * The upstream flat-vector demos are drawn procedurally, so the channel's own
 * identity is applied as a layer over the drawing calls rather than as new art:
 *
 *   PALETTE  every fill in the frame — figures, sets, props, sky — is snapped to
 *            the nearest entry here. One lever re-skins a whole scene, and two
 *            different scenes come out looking like the same channel.
 *   INKED    figures get a real silhouette outline. This is the structural break
 *            from @TheInfographicsShow, whose signature is that it has none;
 *            a palette swap alone still reads as that channel.
 *   HEAD     face pivot multiplier.
 *   HAND     hand radius multiplier. The upstream default of 32 reads as a
 *            balloon at character scale.
 *
 * Chosen 2026-12-17 after rendering seven styles and six restyle variants
 * (see projects/REUSABLE.md). This file is the single source of those numbers.
 */

export const DNA = {
  head: 1.02,
  hand: 0.58,
  outline: 7,
  outlineColor: "#22262B",
  /** Drop the translucent shade/light overlays for true-flat fills. */
  flatten: true,
  palette: [
    // Grounds and paper
    "#EFEADF", "#FFFFFF", "#D6D0C2",
    // Ink and the cool structural mid-band. Without the mid greys a suit's
    // lapel trim finds no near neighbour and snaps into the dark end of the
    // skin ramp, printing brown wedges across every shoulder.
    "#22262B", "#343B44", "#44505C", "#4F4A55", "#5A6472", "#75606B", "#7A8894",
    // Accents
    "#B4553F", "#C8714A", "#1F4A4E", "#9FB0A8",
    // Food. A warm crumb and a herb green, or every dish collapses into brick.
    "#D9A24B", "#6E8B5E",
    // Skin ramp
    "#EFCDB2", "#D3A484", "#A87552", "#7C5137",
  ],
};

/**
 * Nearest-colour snap into `palette`, preserving any alpha suffix.
 * Cached, so the per-frame cost is one Map lookup.
 */
export function makeCmap(palette) {
  const pal = palette.map(h => [
    parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), h,
  ]);
  const cache = new Map();
  return function cmap(col) {
    if (!pal.length || typeof col !== "string" || col[0] !== "#") return col;
    const hit = cache.get(col);
    if (hit !== undefined) return hit;
    let hex = col.slice(1), alpha = "";
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    if (hex.length === 8) { alpha = hex.slice(6); hex = hex.slice(0, 6); }
    else if (hex.length !== 6) { cache.set(col, col); return col; }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    let best = null, bestD = Infinity;
    for (const [pr, pg, pb, ph] of pal) {
      // Weighted so luma dominates: light and dark must never swap places.
      const d = 3 * (pr - r) ** 2 + 5 * (pg - g) ** 2 + 2 * (pb - b) ** 2;
      if (d < bestD) { bestD = d; best = ph; }
    }
    const out = best + alpha;
    cache.set(col, out);
    return out;
  };
}

/**
 * Silhouette outline for a group of draw calls.
 *
 * The group is rendered to an offscreen canvas under the live transform, tinted
 * to the outline colour, and stamped in a ring behind the clean copy. Callers
 * pass the group's box in *current local coordinates*; only that rectangle is
 * blitted, which is the difference between 20 small copies per figure and 20
 * full-frame ones.
 *
 * `getCtx`/`setCtx` exist because the host scene draws through a single mutable
 * `c` binding — the group has to be redirected without rewriting every call.
 */
export function makeInked({ getCtx, setCtx, getCanvas, outline, outlineColor, samples = 20 }) {
  const off = document.createElement("canvas");
  const tint = document.createElement("canvas");
  const TAU = Math.PI * 2;

  return function inked(draw, bx0, by0, bx1, by1) {
    const c = getCtx();
    if (!outline) return draw();
    const cv = getCanvas();
    for (const q of [off, tint]) {
      if (q.width !== cv.width || q.height !== cv.height) { q.width = cv.width; q.height = cv.height; }
    }

    const tf = c.getTransform();
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [lx, ly] of [[bx0, by0], [bx1, by0], [bx0, by1], [bx1, by1]]) {
      const px = tf.a * lx + tf.c * ly + tf.e;
      const py = tf.b * lx + tf.d * ly + tf.f;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const pad = outline + 2;
    const x0 = Math.max(0, Math.floor(minX - pad));
    const y0 = Math.max(0, Math.floor(minY - pad));
    const x1 = Math.min(cv.width, Math.ceil(maxX + pad));
    const y1 = Math.min(cv.height, Math.ceil(maxY + pad));
    const w = x1 - x0, h = y1 - y0;
    if (w <= 0 || h <= 0) return;

    const oc = off.getContext("2d"), tc = tint.getContext("2d");
    // Clear whole, blit narrow. A partial clear leaves the previous group's
    // pixels just outside this box, and the resampler below reaches for them.
    oc.setTransform(1, 0, 0, 1, 0, 0);
    oc.clearRect(0, 0, off.width, off.height);
    oc.setTransform(tf);
    setCtx(oc);
    try { draw(); } finally { setCtx(c); }

    tc.setTransform(1, 0, 0, 1, 0, 0);
    tc.clearRect(0, 0, tint.width, tint.height);
    tc.save();
    tc.beginPath();
    tc.rect(x0, y0, w, h);
    tc.clip();
    tc.globalCompositeOperation = "source-over";
    tc.drawImage(off, x0, y0, w, h, x0, y0, w, h);
    tc.globalCompositeOperation = "source-in";
    tc.fillStyle = outlineColor;
    tc.fillRect(x0, y0, w, h);
    tc.restore();

    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < samples; i++) {
      const ang = i * TAU / samples;
      // Whole-pixel offsets only: a fractional destination makes drawImage
      // resample the sub-rectangle and sample outside it, printing a seam.
      c.drawImage(tint, x0, y0, w, h,
        x0 + Math.round(Math.cos(ang) * outline),
        y0 + Math.round(Math.sin(ang) * outline), w, h);
    }
    c.drawImage(off, x0, y0, w, h, x0, y0, w, h);
    c.restore();
  };
}
