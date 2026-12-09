# Third-Party Licenses & Cultural Provenance Attributions

Every asset, font, audio stream, and external library used in **Smrithi & Ved — Guruvayur Kerala 3D Wedding Invitation** is documented below and enforced at build time by [`scripts/verify-assets.ts`](scripts/verify-assets.ts) against [`assets.json`](assets.json).

---

## 1. Repository Source Code

- **Scope:** Original Next.js, TypeScript, React Three Fiber worlds, scroll engine, API handlers, security guards, and build scripts (`src/`, `app/`, `scripts/`, `tests/`).
- **Author:** Ananya Biju (`@itsananyaaa`)
- **License:** **MIT License** — see [`LICENSE`](LICENSE).

---

## 2. Fonts (SIL Open Font License 1.1)

Self-hosted via `next/font/google` in [`app/layout.tsx`](app/layout.tsx):

| Font Family | Script Coverage | License | Source |
|---|---|---|---|
| **Cormorant Garamond** | Latin Display / Serif | SIL OFL 1.1 | Google Fonts |
| **Hanken Grotesk** | Latin Humanist Sans / UI | SIL OFL 1.1 | Google Fonts |
| **Noto Serif Malayalam** | Malayalam (`lang="ml"`) | SIL OFL 1.1 | Google Fonts |

---

## 3. Public-Domain PBR Textures (`CC0-1.0`)

Verified via the Poly Haven public API and stored under `public/textures/`:

| Texture Set | Creators | License | Source URL |
|---|---|---|---|
| `dark_wood` | Dario Barresi, Dimitrios Savva, Rico Cilliers | CC0-1.0 Universal | https://polyhaven.com/a/dark_wood |
| `clay_roof_tiles` | Amal Kumar | CC0-1.0 Universal | https://polyhaven.com/a/clay_roof_tiles |
| `clay_plaster` | Amal Kumar | CC0-1.0 Universal | https://polyhaven.com/a/clay_plaster |
| `granite_tile_02` | Charlotte Baglioni | CC0-1.0 Universal | https://polyhaven.com/a/granite_tile_02 |

---

## 4. Architectural & Cultural Modelling References

| Asset / Reference | Author | License | Usage Policy |
|---|---|---|---|
| `009392022 Guruvayur temple, Kerala 004.jpg` | Ms Sarah Welch | CC0-1.0 Universal | Architectural proportion reference only ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:009392022_Guruvayur_temple,_Kerala_004.jpg)); excluded from shipped `/public` files to protect bystander privacy. |
| `Kerala Lamp LowPoly Nilavilakku` | connect2vineeth | CC BY 4.0 | Structural silhouette reference ([Sketchfab](https://sketchfab.com/3d-models/kerala-lamp-lowpoly-nilavilakku-08bf16615d7945ac9f457ac6b359f584)); replaced in build by an original procedural bell-metal geometry (`public/models/nilavilakku.glb`, CC0-1.0). |

---

## 5. Audio Streams & Synthesized Sound Effects

| Asset / Stream | Source / Method | License / Terms |
|---|---|---|
| `public/audio/bell-chime.wav` | Procedurally synthesized via Python DSP & WebAudio harmonic partials (`scripts/process-assets.py`) | **CC0-1.0 Universal** |
| `public/audio/dawn-ambience.wav` | Procedurally synthesized C-tanpura harmonic pad (`scripts/process-assets.py`) | **CC0-1.0 Universal** |
| Classical Sitar & Flute Track (`CqXjW27NlHs`) | *"Most Beautiful Indian Wedding Classical Instrumental \| Joyful Background Music \| Sitar \| Flute"* by **[ClassicalTune](https://www.youtube.com/@ClassicalTune)** — embedded dynamically via official YouTube IFrame Player API ([YouTube link](https://www.youtube.com/watch?v=CqXjW27NlHs)) | **YouTube Standard License** — streamed directly from YouTube; audio file is not redistributed or bundled in this repo. |

---

## 6. Generated Placeholder Media & Sample Couple Portraits

| Directory | Origin | Attribution & Usage Note |
|---|---|---|
| `public/videos/master-journey.mp4` & `public/videos/sheets/master-00..59.webp` | User-supplied AI-generated Kerala wedding journey videography, frame-extracted & restored locally (`scripts/extract-video-sheets.mjs`) | **Original / Showcase Demo Media** — included for this sample showcase; replace with custom videography for commercial use. |
| `public/images/events/*.png` & `public/images/sadya/*.png` | AI-generated placeholders & PIL illustrations | **Generated Placeholder** — clearly disclosed as synthetic editorial placeholders for showcase demonstration. |
| `public/images/couple/bride.png` & `groom.png` | User-supplied sample couple portraits | **Sample Showcase Assets (All Rights Reserved)** — excluded from the MIT code license; replace with real couple portraits before publishing a personal wedding invitation (`docs/CONTENT-GUIDE.md`). |

---

## 7. Open-Source & Third-Party NPM Dependencies

- **MIT License:** `next`, `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`, `lenis`, `zustand`, `zod`, `detect-gpu`, `tailwindcss`, `vitest`, `@playwright/test`, `@axe-core/playwright`.
- **GSAP Standard "No Charge" License:** `gsap` (used for ScrollTrigger & ticker synchronization under GreenSock's standard no-charge license; commercial SaaS resale or gated multi-developer redistribution requires a GSAP Club license where applicable).
