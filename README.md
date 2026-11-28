# NEXORA

An interactive concept site for a fictional energy drink brand. The product viewer uses a lathed aluminum body, a separate lid and pull tab, and the three supplied wraparound labels. Drag a can to rotate it or use the left and right arrow keys after focusing the viewer. The flavor inspector also supports vertical drag to tilt the can.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the address printed by Next.js. To verify the production build:

```sh
npm run typecheck
npm run build
npm start
```

## Vercel

Import this repository, select the branch containing the finished site, and use the **Next.js** preset with the repository root as the root directory. The standard install and build settings apply. All textures, product renders, fonts and environment artwork are served locally. The site requires no API keys.

## Assets

The original concept, desktop and mobile references, and full-resolution label images are in the repository root. The live model loads WebP label textures. Devices without WebGL display product renders made from the same geometry. Font licenses are included beside the font files in `public/fonts`.
