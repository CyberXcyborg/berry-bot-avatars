// Writes one static SVG per fruit into svg/, plus banner.svg. Run: node export.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fruitSVG } from "./fruit-avatar.js";
import { W, H, SIZE, TITLE, SUBTITLE, places } from "./banner.js";
const fruits = JSON.parse(readFileSync("fruits.json", "utf8"));
for (const f of fruits) writeFileSync(`svg/${f.id}.svg`, fruitSVG(f, { size: 512 }));

const items = places(fruits).map(({ fruit, x, y }) =>
  `<g transform="translate(${x} ${y})">${fruitSVG(fruit, { size: SIZE }).replace(/^<svg xmlns="[^"]*"/, "<svg")}</g>`).join("\n");
writeFileSync("banner.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<title>${TITLE}</title>
<defs><clipPath id="card"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="24"/></clipPath></defs>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="24" fill="#141416" stroke="#26262a"/>
<g font-family="Inter, system-ui, -apple-system, sans-serif">
  <text x="72" y="196" font-size="67" font-weight="600" fill="#f4f4f5" letter-spacing="-1.3">${TITLE}</text>
  ${SUBTITLE.map((s, i) => `<text x="72" y="${246 + i * 34}" font-size="24" fill="#9a9aa2">${s}</text>`).join("\n  ")}
</g>
<g clip-path="url(#card)">${items}</g>
</svg>`);
