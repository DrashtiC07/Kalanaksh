# Kalanaksh

## Why we built it

We wanted to make it easier to work with patterns inspired by Gujarat’s textile crafts. Say you like the way a cluster of Bandhani dots repeats, but the dots feel too close together for a wedding invitation. With a flat image, changing the spacing often means redrawing the pattern.

Kalanaksh draws each repeat in code. You can move the clusters further apart, try a different colour palette and see how the whole design changes.

The collection draws on 24 crafts from Gujarat. Each pattern is our digital interpretation. The [craft stories](https://kalanaksh.vercel.app/credits/) introduce the people, places and techniques behind the designs.

## How to use it

### In the Studio

[Open Bandhani in the Studio](https://kalanaksh.vercel.app/studio/?craft=bandhani) and try changing the dot size and spacing separately. Switch to the wallpaper preview to see how the pattern repeats across a larger area. When you like the result, download an SVG or PNG, or copy the CSS for your site.

### In your project

Install the package if you want to generate patterns in your own code. It uses ES modules, requires Node.js 22.12 or later and has no runtime dependencies.

```sh
npm install kalanaksh
```

**Add a Bandhani background.** Run this after the banner element is on the page.

```js
import { patternCss } from 'kalanaksh/css'

const banner = document.querySelector('.banner')
banner.style.cssText = patternCss('bandhani', { scale: 0.75 })
```

For a denser repeat, lower `scale` to `0.5`. For larger dots, try `1.5`.

**Make a Patola tile in your colours.** Start with a colour you already use. `colourways` gives you eight palettes by default. This example uses the first one.

```js
import { colourways } from 'kalanaksh/brand'
import { patternSvg } from 'kalanaksh/svg'

const [palette] = colourways('#C2185B')
const svg = patternSvg('patola', { palette })
```

Save the text in `svg` as `patola.svg` to open the tile in a browser or design tool.

[MIT license](https://github.com/DrashtiC07/Kalanaksh/blob/heritage-maximalist-ui/LICENSE)
