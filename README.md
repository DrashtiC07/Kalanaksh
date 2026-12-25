# Kalanaksh

Kalanaksh turns patterns inspired by 24 crafts from Gujarat into repeating CSS backgrounds and SVG tiles. The pattern engine has no runtime dependencies.

Try [Bandhani in the Studio](https://kalanaksh.vercel.app/studio/?craft=bandhani) to see how the dots repeat. Adjust the spacing and colours, then copy the CSS or download an SVG or PNG.

## Add a background

Use ES modules and Node.js 22.12 or later.

```sh
npm install kalanaksh
```

```js
import { patternCss } from 'kalanaksh/css'

const banner = document.querySelector('.banner')
banner.style.cssText = patternCss('bandhani', { scale: 0.75 })
```

## Make a tile in your colours

`colourways` gives you eight palettes from one hex colour. Here’s how to use the first one for a Patola tile.

```js
import { colourways } from 'kalanaksh/brand'
import { patternSvg } from 'kalanaksh/svg'

const [tonal] = colourways('#C2185B')
const svg = patternSvg('patola', { palette: tonal })
```

`svg` is a complete SVG string. Save it as `patola.svg` or pass it to your design tool.

## Run the Studio locally

From a checkout of the [repository](https://github.com/DrashtiC07/Kalanaksh), run

```sh
npm ci
npm run dev
```

Run `npm run build:lib` before `npm test`. The pattern pack tests use the built library.

These are digital interpretations of Gujarat’s crafts. The [craft stories](https://kalanaksh.vercel.app/credits/) introduce the communities and techniques behind them.

[MIT license](https://github.com/DrashtiC07/Kalanaksh/blob/heritage-maximalist-ui/LICENSE)
