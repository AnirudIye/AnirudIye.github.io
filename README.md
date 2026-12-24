# anirudiye.github.io

My personal site, live at [anirudiye.github.io](https://anirudiye.github.io). It uses React, TypeScript and Vite.

```bash
npm install
npm run dev
```

Pushing to `main` builds and publishes the site. It also rebuilds every Monday, so the commit map stays current.

- `src/content.tsx` holds the projects, experience and skills.
- `src/Personal.tsx` is the personal page, at `/personal/`.
- `src/WaveMosaic.tsx` is the WebGL background.
- `src/reactbits/` holds a component from [React Bits](https://reactbits.dev), under the license in that folder.
- `scripts/prerender.mjs` writes each page's text into the built HTML.
- `npm run contributions` refreshes the saved commit map from my GitHub profile.
