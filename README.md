# Berry Bot Avatars

![Berry Bot Avatars](banner.svg)

18 animated fruit and berry avatars with a tiny renderer of their own. No dependencies.

**Website:** https://cyberxcyborg.github.io/berry-bot-avatars/

- **Live:** they bounce, sway, blink, and look at your mouse.
- **Static:** one SVG per fruit in [`svg/`](svg), plus [`banner.svg`](banner.svg).

## Use one

```html
<div id="bot" style="width:120px;height:120px"></div>
<script type="module">
  import { mountFruit } from "./fruit-avatar.js";
  const fruits = await (await fetch("fruits.json")).json();
  mountFruit(document.querySelector("#bot"), fruits.find((f) => f.id === "berry"));
</script>
```

## A fruit

```json
{ "id": "berry", "name": "Berry", "color": "#ff1a4d",
  "path": "M50 88 C30 80 ...Z",
  "eyes": { "x": 50, "y": 48, "spacing": 14, "size": 0.9, "style": "happy", "color": "#151515" } }
```

`path` is one SVG path in a `0 0 100 100` box. Eye styles: `oval`, `dot`, `happy`, `sleepy`, `sparkle`, `wide`.

## Files

| File | |
| --- | --- |
| `fruit-avatar.js` | Renderer: `fruitSVG(fruit)` and `mountFruit(element, fruit)` |
| `fruits.json` | All 18 fruits |
| `fruits.html` | Gallery |
| `banner.html`, `banner.js` | Live banner and its layout |
| `export.mjs` | Rebuilds `svg/` and `banner.svg`: `node export.mjs` |

Open the pages through a local server (they load `fruits.json`), for example `python3 -m http.server`.

Inspired by [Open Bot Avatar](https://github.com/DominikScholz/open-bot-avatar).

## Support

If you like Berry Bot Avatars, you can [buy me a coffee](https://buymeacoffee.com/cyberxcyborg).

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-ffdd00?logo=buymeacoffee&logoColor=000)](https://buymeacoffee.com/cyberxcyborg)

## License

MIT. See [LICENSE](LICENSE).
