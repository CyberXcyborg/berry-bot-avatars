// Fruit Avatar: a tiny standalone renderer. No dependencies.
// A fruit: { id, name, color, path (SVG path in a 0 0 100 100 box), eyes: { x, y, spacing, size, style, color } }
// Eye styles: "oval", "dot", "happy", "sleepy", "sparkle", "wide".

const EYE = {
  oval: (s) => `<ellipse rx="${2.2 * s}" ry="${5 * s}" fill="currentColor"/>`,
  dot: (s) => `<circle r="${2.8 * s}" fill="currentColor"/>`,
  happy: (s) => `<path d="M${-4 * s} ${2 * s} Q0 ${-5 * s} ${4 * s} ${2 * s}" fill="none" stroke="currentColor" stroke-width="${2.2 * s}" stroke-linecap="round"/>`,
  sleepy: (s) => `<path d="M${-4 * s} 0 Q0 ${4 * s} ${4 * s} 0" fill="none" stroke="currentColor" stroke-width="${2.2 * s}" stroke-linecap="round"/>`,
  sparkle: (s) => `<ellipse rx="${3 * s}" ry="${4.4 * s}" fill="currentColor"/><circle cx="${-1 * s}" cy="${-1.8 * s}" r="${1.1 * s}" fill="#fff"/>`,
  wide: (s) => `<circle r="${4.4 * s}" fill="#fff"/><circle class="pupil" r="${2.2 * s}" fill="currentColor"/>`,
};
// Styles that are already closed or curved don't blink.
const BLINKS = new Set(["oval", "dot", "sparkle", "wide"]);

let uid = 0;

/** Returns a complete SVG string for one fruit. Used for the live avatar and for file export. */
export function fruitSVG(f, { size = 100, title = f.name } = {}) {
  const id = `fa${uid++}`;
  const e = f.eyes, eyeColor = e.color || "#151515";
  const eye = (dx) => `<g class="eye" transform="translate(${e.x + dx} ${e.y})">${EYE[e.style](e.size)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img">
<title>${title}</title>
<defs>
  <clipPath id="${id}c"><path d="${f.path}"/></clipPath>
  <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></linearGradient>
  <radialGradient id="${id}r" cx="0.35" cy="0.3" r="0.85">
    <stop offset="0" stop-color="#fff" stop-opacity="0.35"/><stop offset="0.45" stop-color="#fff" stop-opacity="0"/>
    <stop offset="0.75" stop-color="#000" stop-opacity="0.12"/><stop offset="1" stop-color="#000" stop-opacity="0.4"/>
  </radialGradient>
  <filter id="${id}s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>
  <filter id="${id}b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.2"/></filter>
</defs>
<ellipse class="shadow" cx="50" cy="94" rx="26" ry="3.5" fill="#000" opacity="0.35" filter="url(#${id}s)"/>
<g class="body">
  <path d="${f.path}" fill="${f.color}"/>
  <g clip-path="url(#${id}c)">
    <g filter="url(#${id}b)"><path d="${f.path}" fill="#fff" opacity="0.6"/><path d="${f.path}" fill="${f.color}" transform="translate(3.5 3.5)"/></g>
    <rect width="100" height="100" fill="url(#${id}r)"/>
    <rect width="100" height="100" fill="url(#${id}g)"/>
  </g>
  <g class="eyes" style="color:${eyeColor}">${eye(-e.spacing / 2)}${eye(e.spacing / 2)}</g>
</g>
</svg>`;
}

/** Mounts a live avatar: gentle bob, blinking, and eyes that follow the pointer. Returns a destroy function. */
export function mountFruit(el, f, { followPointer = true } = {}) {
  el.innerHTML = fruitSVG(f, { size: "100%" });
  const svg = el.querySelector("svg"), body = svg.querySelector(".body"), eyes = svg.querySelector(".eyes");
  const shadow = svg.querySelector(".shadow");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const phase = Math.random() * 1000, speed = 0.9 + Math.random() * 0.3;
  let gx = 0, gy = 0, tx = 0, ty = 0, raf, blinkAt = performance.now() + 1500 + Math.random() * 3000;

  const onMove = (ev) => {
    const r = svg.getBoundingClientRect();
    const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy) || 1, k = Math.min(1, len / 300);
    tx = (dx / len) * k; ty = (dy / len) * k;
  };
  if (followPointer) addEventListener("pointermove", onMove);

  const tick = (t) => {
    raf = requestAnimationFrame(tick);
    gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
    // Idle motion: bounce, a little sway, and squash at the bottom of each bounce.
    const a = reduced ? 0 : ((t + phase) / 650) * speed;
    const bob = Math.sin(a) * 3, tilt = Math.sin(a * 0.5) * 4 + gx * 4;
    const squash = 1 + Math.min(0, Math.sin(a)) * -0.04;
    body.setAttribute("transform", `translate(${gx * 2} ${bob + gy})` +
      ` rotate(${tilt} 50 90) translate(50 90) scale(${squash} ${2 - squash}) translate(-50 -90)`);
    // Shadow shrinks and fades as the fruit rises.
    const lift = (bob + 3) / 6;
    shadow.setAttribute("transform", `translate(${50 + gx * 2} 94) scale(${0.85 + lift * 0.15} 1) translate(-50 -94)`);
    shadow.setAttribute("opacity", 0.22 + lift * 0.15);
    let blink = 1;
    if (!reduced && BLINKS.has(f.eyes.style)) {
      const p = (t - blinkAt) / 140;
      if (p > 2) blinkAt = t + 2000 + Math.random() * 4000;
      else if (p > 0) blink = Math.max(0.1, Math.abs(1 - p));
    }
    const ex = f.eyes.x, ey = f.eyes.y;
    eyes.setAttribute("transform", `translate(${gx * 3} ${gy * 3}) translate(${ex} ${ey}) scale(1 ${blink}) translate(${-ex} ${-ey})`);
  };
  raf = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", onMove); el.innerHTML = ""; };
}
