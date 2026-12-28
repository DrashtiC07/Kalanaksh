# Kalanaksh

Repeating CSS backgrounds and SVG tiles inspired by 24 crafts from Gujarat.

```sh
npm install kalanaksh
```

## Add a Bandhani background

```js
import { patternCss } from 'kalanaksh/css'

const banner = document.querySelector('.banner')
banner.style.cssText = patternCss('bandhani', { scale: 0.75 })
```

Try `patola` or `ajrakh` in place of `bandhani`. Set `scale` to `1` for the original tile size.

ES modules · Node.js 22.12+ · No runtime dependencies

[Sponsor Kalanaksh on GitHub](https://github.com/sponsors/DrashtiC07)

[Pattern Studio](https://kalanaksh.vercel.app/studio/) · [Craft stories](https://kalanaksh.vercel.app/credits/) · [MIT license](https://github.com/DrashtiC07/Kalanaksh/blob/heritage-maximalist-ui/LICENSE)
