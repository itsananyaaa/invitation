# Asset Manifest & Licensing Policy

**Verification Date:** 2026-12-08  
**Policy:** Every asset in `/public` must be recorded in `assets.json` with a verified licence (`CC0`, `CC-BY-3.0`, `CC-BY-4.0`, `ORIGINAL`, or approved editorial license). Any `UNKNOWN`, `CC-BY-SA`, `CC-BY-NC`, `CC-BY-ND`, or unverified asset fails `npm run verify:assets`.

---

## 1. Verified External CC0 Textures (Poly Haven)

All Poly Haven PBR textures (`diff.jpg`, `nor.jpg`, `rough.jpg`, 1K) were fetched directly from `https://dl.polyhaven.org/` with metadata verified via `https://api.polyhaven.com/info/<id>` on 2026-12-08:

| Texture Set | Author(s) | Licence | Source URL | Used In |
|---|---|---|---|---|
| `dark_wood` | Dario Barresi, Dimitrios Savva, Rico Cilliers | CC0-1.0 | https://polyhaven.com/a/dark_wood | Threshold doors, Heritage Hall timber, Sadya table |
| `clay_roof_tiles` | Amal Kumar | CC0-1.0 | https://polyhaven.com/a/clay_roof_tiles | Guruvayur gateway & nalukettu tiled roofs |
| `clay_plaster` | Amal Kumar | CC0-1.0 | https://polyhaven.com/a/clay_plaster | Whitewashed temple & courtyard plaster walls |
| `granite_tile_02` | Charlotte Baglioni | CC0-1.0 | https://polyhaven.com/a/granite_tile_02 | Temple plaza & kulam stone steps |

---

## 2. Modelling References (Not Shipped in `/public`)

| Reference | Author | Licence | Source URL | Notes |
|---|---|---|---|---|
| `009392022 Guruvayur temple, Kerala 004.jpg` | Ms Sarah Welch | CC0-1.0 | https://commons.wikimedia.org/wiki/File:009392022_Guruvayur_temple,_Kerala_004.jpg | Used as architectural proportion reference for the Kerala gabled gateway, mukhappu, deepastambham, and dwajasthambham. Kept out of `/public` because identifiable visitors appear in the foreground. |
| `Kerala Lamp LowPoly Nilavilakku` | connect2vineeth | CC-BY-4.0 | https://sketchfab.com/3d-models/kerala-lamp-lowpoly-nilavilakku-08bf16615d7945ac9f457ac6b359f584 | Inspected via Sketchfab API (`CC Attribution`). Because Sketchfab's download endpoint requires authenticated OAuth credentials (unavailable in autonomous mode), we modeled an **original procedural Kerala bell-metal Nilavilakku** (`public/models/nilavilakku.glb`) rather than shipping an unverified copy. |

---

## 3. Original Procedural & Generated Assets

- **3D Model (`public/models/nilavilakku.glb`):** Procedural Three.js bell-metal *nilavilakku* with stepped pedestal, fluted stem, oil reservoir, 5 distinct wick spouts, and *kalasam* finial, optimized with `@gltf-transform/cli`.
- **Audio (`public/audio/bell-chime.wav`, `public/audio/dawn-ambience.wav`):** Original CC0 synthesized bronze temple bell harmonics and loopable serene drone pad (`scripts/process-assets.py`).
- **Celebration Card Artworks (`public/images/events/*.png`):** AI-generated editorial illustrations (`docs/ASSET-PROMPTS.md`), disclosed as "Generated placeholder" in Visual Credits.
- **Sadya Top-Down Dish Cut-Outs (`public/images/sadya/*.png`):** AI-generated consistent studio overhead 2×2 dish sheets, alpha-matted and sliced (`scripts/process-assets.py`), disclosed as "Generated placeholder" in Visual Credits.
- **Chapter Poster Fallbacks (`public/posters/chapter-01..12.png`):** Generated atmospheric gradient posters for WebGL-off Poster Mode.
