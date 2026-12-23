# Kalanaksh

Kalanaksh is a collection of repeating patterns inspired by 24 crafts from Gujarat. Pick one in the [Studio](https://kalanaksh.vercel.app/studio/), change the colours and scale, then copy the CSS or save the design as an SVG or PNG.

You can also [write a letter](https://kalanaksh.vercel.app/letters/) on patterned paper or collect a stamp. Anyone with the full letter link can read it, so share it with care.

## Use a pattern

```sh
npm install kalanaksh
```

```js
import { patternCss } from 'kalanaksh/css'

const banner = document.querySelector('.banner')
banner.style.cssText = patternCss('bandhani')
```

## Run locally

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Run `npm run build:lib` before `npm test`. The pattern pack tests use the built library. To build the website, run `npm run build`.

These are digital interpretations of Gujarat’s crafts. The [craft stories](https://kalanaksh.vercel.app/credits/) introduce the communities and techniques behind them.

[MIT license](LICENSE)
