# LUMINA — The Optical Atelier

A local interactive optics website. Start with the illuminated arrow and drag the screen. Use Laboratories to move between experiments and Settings to select diagram-only rendering.

## Local preview

Open PowerShell in this directory and run `npm run preview -- --host 127.0.0.1`. Open the loopback address printed by Vite. The site needs HTTP for modules and offline support. The production website is in dist. Development uses `npm run dev`.

The installed dependency tree is ready. On another machine use Node 22.12+ or a compatible newer Node release, then `npm ci`. Rebuild with `npm run build`. Use `node scripts/icons.js` after changing public/mark.svg. Browser checks and icon creation use installed Google Chrome.

## Verification

Run in order.

1. `npm test`
2. `npm run build`
3. `node scripts/verify.js --prod`
4. `node scripts/qa.js`

Use `node scripts/verify.js --prod --visual` to update representative screenshots in tmp. QA uses an isolated browser and does not touch the user's Chrome profile.

## Static delivery

The contents of dist can be served as a GitHub Pages project site. Assets are relative to the document and lab addresses use hashes such as #lab-4. No server API is needed. No publication was performed.

After the first successful service-worker installation, reload online once to confirm availability. Laboratories → Settings → Keep 3D assets offline downloads the optional 3D bundle. The worker switches versions once previously open windows close. Saved observations, challenge progress and sequences live in browser storage for that origin. Clearing site data removes them. Export CSV before clearing storage.

## Sources and assets

- src/physics contains SI calculations and deterministic ray models. src/rendering contains WebGL and SVG rendering.
- blender/Atelier.blend and blender/build.py contain the original apparatus. Run Blender 5.3 from this folder with `blender -b --factory-startup -P blender/build.py`. It regenerates the source, public/bench.glb and an 800×450 preview.
- art/Bench.png is the 1600×900 Cycles still. art/README.md records the built-in generation prompt, image paths and use of the environment.
- PHYSICS_SPEC.md, TEACHER_GUIDE.md, GLOSSARY.md and CURRICULUM.md cover classroom use. PROJECT_STATE.md and TEST_RESULTS.md record scope and limitations.
