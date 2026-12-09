<div align="center">

# Smrithi & Ved — Guruvayur Kerala 3D Wedding Invitation

### *A Scroll-Choreographed Architectural Cinema & Full-Stack Interactive Wedding Experience*

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://smrithi-ved-invitation.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/Source-GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/itsananyaaa/invitation)
[![Solo Project](https://img.shields.io/badge/Authorship-100%25_Solo_Project-651C27?style=for-the-badge)](https://github.com/itsananyaaa)

[![Next.js](https://img.shields.io/badge/Next.js-15.1.7_App_Router-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7_Strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F_9-000000?logo=three.js)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![WCAG 2.2 AA](https://img.shields.io/badge/Accessibility-WCAG_2.2_AA-344B35)](https://www.w3.org/TR/WCAG22/)
[![License: MIT](https://img.shields.io/badge/License-MIT-C49A45.svg)](LICENSE)

**Live Production URL:** [smrithi-ved-invitation.vercel.app](https://smrithi-ved-invitation.vercel.app) · **Author:** **Ananya Biju ([@itsananyaaa](https://github.com/itsananyaaa))**

</div>

---

## Executive Overview

**Smrithi & Ved** is a **100% solo sample wedding invitation showcase** inspired by **Guruvayur Sree Krishna Temple (Thrissur, Kerala)**. Designed as *"a Kerala morning that ends in a thousand lamps,"* the application replaces multi-page navigation with one uninterrupted **12-chapter vertical scroll journey** combining:

- **240 native `1280×720` video frames** (60 WebP sprite sheets restored with Python Laplace watermark inpainting) seamlessly scrubbed in forward and reverse on a HiDPI canvas,
- **7 grouped Three.js / React Three Fiber 3D worlds** synchronized with directional time-of-day lighting, spring physics, and dynamic quality tiers,
- **HTML-first semantic accessibility (WCAG 2.2 AA)** paired with a full **WebGL-off Poster Mode**,
- **Server-validated RSVP & Blessings APIs** supporting pluggable cloud databases (**Upstash Redis**, **Supabase Postgres**), local JSONL/JSON dev storage, and honest device-only fallback.

> *Disclaimer: All names, dates (`2027-02-07`), family placeholders, story captions, venues, and sample contacts in this repository are curated showcase data driven centrally from `src/config/wedding.config.ts`.*

---

## Table of Contents

- [Visual Showcase Gallery](#visual-showcase-gallery)
- [Core Engineering Highlights](#core-engineering-highlights)
- [Solo Ownership & Craftsmanship](#solo-ownership--craftsmanship)
- [System Architecture](#system-architecture)
- [Scroll Engine & Dual-Stage Backdrop Pipeline](#scroll-engine--dual-stage-backdrop-pipeline)
- [The 12-Chapter Experience & Lighting Arc](#the-12-chapter-experience--lighting-arc)
- [Design System & Visual Tokens](#design-system--visual-tokens)
- [Performance Budgets & Adaptive Quality Tiers](#performance-budgets--adaptive-quality-tiers)
- [Backend API, Security & Persistence Architecture](#backend-api-security--persistence-architecture)
- [Cultural Authenticity Safeguards](#cultural-authenticity--editorial-safeguards)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Automated Testing & Verification Matrix](#automated-testing--verification-matrix)
- [Local Setup & Free Cloud Deployment](#local-setup--free-cloud-deployment)
- [Licensing & Third-Party Attributions](#licensing--third-party-attributions)

---

## Visual Showcase Gallery

| Opening Hero (`1440×900` Desktop) | Opening Hero (`390×844` Mobile) |
| :---: | :---: |
| ![Opening Hero Desktop](docs/screenshots/01-opening-desktop.png) | <img src="docs/screenshots/09-opening-mobile.png" alt="Opening Hero Mobile" width="260" /> |
| *Soft frosted burgundy card anchored at `50vw` with symmetrically leaning Bride & Groom cutouts fading out on scroll* | *Responsive portrait framing of Guruvayur's gabled roof & navigation bar with zero horizontal overflow* |

| Sacred Threshold — Carved Timber Doors (`Ch 03`) | The Muhurtham Mandapam (`Ch 06`) |
| :---: | :---: |
| ![Sacred Threshold Doors](docs/screenshots/02-threshold.png) | ![Muhurtham Mandapam](docs/screenshots/04-muhurtham.png) |
| *Brass-studded wooden entrance doors, hanging bells with WebAudio chime & toggleable Nilavilakku* | *Multi-tiered Nilavilakku lamp, kasavu pudavakoda cloth & jasmine garlands before 5-wick reveal* |

| Our Story — Nalukettu Courtyard (`Ch 05`) | The Wedding Celebrations (`Ch 07`) |
| :---: | :---: |
| ![Our Story Polaroids](docs/screenshots/03-our-story.png) | ![Wedding Celebrations Cards](docs/screenshots/05-celebrations.png) |
| *Hanging Polaroids in a sunlit courtyard paired with a focus-trapped accessible modal gallery* | *Five interactive CSS-3D flip cards documenting authentic Kerala Hindu wedding rituals* |

| The Kalyana Sadya (`Ch 09`) | Heirloom Vintage Scroll RSVP (`Ch 10`) |
| :---: | :---: |
| ![Kalyana Sadya Banquet](docs/screenshots/06-sadya.png) | ![Vintage Scroll RSVP](docs/screenshots/07-rsvp-scroll.png) |
| *Overhead banana leaf feast with golden payasam pouring & italic serif closing verse* | *Dark rosewood-and-brass scroll form with 700ms press-and-hold wax seal & live persistence* |

| Night Finale — Vilakkumadam Courtyard (`Ch 12`) |
| :---: |
| ![Night Finale Courtyard](docs/screenshots/08-finale-night.png) |
| *Centered finale above the illuminated courtyard lamps, Deepastambham pillar & one-click Return to Beginning* |

---

## Core Engineering Highlights

<details>
<summary><strong>1. Solving Bidirectional 60fps Video Scrubbing Without H.264 Keyframe Stutter</strong></summary>

Standard `<video>` elements decode forward smoothly along keyframes (GOPs), but reverse-scrolling triggers severe decode stalls and single-frame pauses.
- Built [`scripts/extract-video-sheets.mjs`](scripts/extract-video-sheets.mjs) combining **`ffmpeg`** (extracting the 40-second journey at 6 fps = **240 frames** at native `1280×720`) and **Python + NumPy/PIL** (auto-detecting the corner watermark luminance mask and reconstructing missing pixels with **80-iteration Gauss-Seidel SOR harmonic Laplace inpainting** + micro film-grain synthesis).
- Packed frames into **60 `2×2` WebP sprite sheets** (`public/videos/sheets/master-00..59.webp`), streamed in priority batches inside [`src/scenes/ScrollVideoStage.tsx`](src/scenes/ScrollVideoStage.tsx): chapter-anchor sheets load immediately on mount (`[0, 1, 2, 5, 9, 16, 23, 28, 32, 35, 45, 48, 53, 59]`), background workers stream remaining sheets every `8ms`, and a zero-clear canvas guard (`shouldClear`) prevents blank flash during rapid jumps.

</details>

<details>
<summary><strong>2. Measured DOM Scroll Rail + Multi-Aspect Damped 3D Camera</strong></summary>

- Rather than hardcoding scroll pixel breakpoints that drift across responsive fonts or viewport heights, [`src/engine/rail.ts`](src/engine/rail.ts) measures live DOM offsets (`start`, `stickyEnd`, `end`) on load and resize, yielding a continuous rail coordinate (`-1.0 → 11.999`).
- Each chapter splits progress into a **sticky inspection hold (`0.0 → 0.9`)** and a **transition tail (`0.9 → 1.0`)**.
- [`src/engine/cameraPath.ts`](src/engine/cameraPath.ts) interpolates dedicated camera keyframe tracks per aspect bucket (`portrait < 0.75`, `landscape 0.75–1.9`, `ultrawide > 1.9`) using **frame-rate-independent exponential damping (`1 - exp(-k * dt)`)** driven by **Lenis + GSAP ScrollTrigger** ([`src/engine/scrollSync.ts`](src/engine/scrollSync.ts)).

</details>

<details>
<summary><strong>3. Browser Autoplay Compliance & Non-Shadowed Classical Audio Architecture</strong></summary>

- Modern browsers block unmuted cross-origin audio prior to a user gesture or Site Settings override. [`src/engine/audio.ts`](src/engine/audio.ts) pre-constructs the YouTube IFrame (`CqXjW27NlHs`, *Sitar & Flute*) with explicit `compute-pressure` and `autoplay` permissions (`mute: 1, autoplay: 1`) so YouTube streams and buffers without tripping Chrome autoplay pauses at `t = 0`.
- `tryAutoStartOnLoad()` probes native audio permission cleanly: if allowed (Site Settings → Sound → Allow or high browser engagement), playback starts unmuted automatically; otherwise, the pre-buffered player unmutes instantaneously on **any** capture-phase interaction (`pointerdown`, `mousedown`, `click`, `touchstart`, `keydown`) anywhere on screen.
- Includes synthesized multi-partial **WebAudio bronze temple bell chimes** and CC0 WAV ambient audio fallbacks.

</details>

<details>
<summary><strong>4. GPU Lifecycle Governance, Sustained-Frame DPR Scaling & Memory Plateau</strong></summary>

- A single persistent Three.js `<Canvas>` ([`src/scenes/PersistentCanvas.tsx`](src/scenes/PersistentCanvas.tsx)) keeps GPU memory flat by mounting **only the active world + pre-warmed next world**, disposing unshared geometries, materials, and textures once beyond the retention window ([`src/engine/sceneManager.ts`](src/engine/sceneManager.ts)).
- [`src/engine/perfGovernor.ts`](src/engine/perfGovernor.ts) avoids jittery DPR thrashing by scaling pixel ratio only after **sustained** slow or fast frame windows.
- Proven via Playwright across **3 full Ch1 → Ch12 loops** (`tests/e2e/webgl-audit.spec.ts`) ensuring geometry and texture counts plateau without memory leaks.

</details>

<details>
<summary><strong>5. Pluggable Serverless Storage & Defense-in-Depth Security</strong></summary>

- [`src/server/stores/index.ts`](src/server/stores/index.ts) automatically resolves persistence targets cleanly across environments: **Upstash REST Redis** → **Supabase Postgres** → **Local JSONL/JSON dev store (`.data/`)** → **Read-only browser demo store (`localStorage`)** — while enforcing explicit `storageKind` confirmation copy so users are never misled about persistence.
- API routes apply **Zod `.strict()`** schema validation (rejecting unknown keys), honeypot spam trapping, control-character sanitization, URL/email/phone moderation (`src/server/moderation.ts`), salted IP-hash rate limiting, `nameHash` RSVP deduplication, and `ADMIN_TOKEN` bearer authorization for CSV export and moderation.

</details>

---

## Solo Ownership & Craftsmanship

This project was researched, designed, coded, tested, documented, and deployed **single-handedly** by **Ananya Biju ([@itsananyaaa](https://github.com/itsananyaaa))**:

| Engineering Pillar | Responsibilities Executed Solo |
|---|---|
| **Cultural & Historical Research** | Sourced Guruvayur exterior terminology (*Kizhakkenada*, *Padinjarenada*, *Deepastambham*, *Dwajasthambham*, *Nalambalam*, *Vilakkumadam*), Kerala wedding rituals (*Nischayam*, *Lagna Patrika*, *Mothiram Maattal*, *Manjal Neattu*, *Thalikettu*, *Pudavakoda*), and documented 19-course *Sadya* serving order ([`docs/RESEARCH.md`](docs/RESEARCH.md)). |
| **3D Scenes & Procedural Assets** | Authored 7 modular Three.js/R3F worlds (`DawnWorld`, `ThresholdWorld`, `HeritageHallWorld`, `CourtyardWorld`, `DioramaWorld`, `SadyaWorld`, `NightWorld`), procedural `nilavilakku.glb`, instanced jasmine/lamp fields, and verified Poly Haven CC0 PBR textures ([`assets.json`](assets.json)). |
| **Media & Image Engineering** | Built automated `ffmpeg` + Python harmonic Laplace inpainting scripts cleanly removing corner watermarks while preserving 100% full-bleed `16:9` composition, plus tightly trimmed transparent couple overlays (`bride.png`, `groom.png`). |
| **Frontend Architecture & UI/UX** | Engineered semantic HTML-first 12-chapter shell, CSS 3D flip celebration cards, focus-trapped Polaroid modal gallery, dark rosewood-and-brass Vintage Scroll RSVP, IST `+05:30` countdown & UTC `.ics` / Google Calendar generator, and responsive layouts (`360px` to `2560px`). |
| **Backend & Cloud DevOps** | Implemented REST APIs, multi-adapter persistence layer, security sanitizers, live Vercel Hobby CI/CD deployment, and automated Vitest + Playwright + Axe-core verification pipelines. |

---

## System Architecture

```mermaid
flowchart TB
    subgraph Client["Client Runtime (Next.js 15 App Router + React 19)"]
        HTML["HTML-First 12 Chapters (Semantic Landmarks, ARIA Live Regions, Keyboard Nav)"]
        LENIS["ScrollEngine (Lenis Smooth Scroll + GSAP ScrollTrigger + DOM Rail)"]
        STORE["Zustand UI Store (Rail, TimeOfDay, QualityTier, Mute, Interactions)"]
        AUDIO["InvitationAudioManager (YouTube CqXjW27NlHs + WAV + WebAudio Chime)"]

        subgraph Backdrop["Dual-Stage Persistent Backdrop"]
            VIDEO["ScrollVideoStage (240 Native-HD Frames across 60 WebP Sprite Sheets)"]
            CANVAS["PersistentCanvas (Three.js / R3F 7 Grouped Worlds + Poster Fallback)"]
        end
    end

    subgraph Security["Validation & API Boundary (Next.js Route Handlers)"]
        API_RSVP["POST /api/rsvp & GET /api/rsvp/export"]
        API_BLESS["GET/POST /api/blessings & POST /api/blessings/hide"]
        API_HEALTH["GET /api/health"]
        GUARD["Zod .strict() · Honeypot · Sanitizer · IP-Hash Rate Limit · Name Dedupe"]
    end

    subgraph Adapters["Pluggable Storage Adapters (src/server/stores/)"]
        UPSTASH["upstashStore.ts (Upstash REST Redis - Zero SQL Schema)"]
        SUPA["supabaseStore.ts (Supabase Postgres Tables)"]
        FILE["fileStore.ts (Dev Local .data/ JSONL & JSON)"]
        BROWSER["browserDemoStore.ts (Read-Only Serverless Demo Fallback)"]
    end

    HTML --> LENIS
    LENIS --> STORE
    STORE --> VIDEO
    STORE --> CANVAS
    STORE --> AUDIO
    HTML -->|"Validated Form & Petal Payloads"| Security
    Security --> GUARD
    GUARD --> Adapters
```

---

## Scroll Engine & Dual-Stage Backdrop Pipeline

### Scroll-to-Visual State Synchronization

```mermaid
flowchart LR
    Scroll["Window Scroll (scrollY)"] --> Rail["measureRail(scrollY): -1.0 to 11.999"]
    Rail --> Split{"Sticky Span or Exit Tail?"}
    Split -->|"t: 0.0 -> 0.9"| Sticky["Sticky Focus Hold (Props & Cards Interactive)"]
    Split -->|"t: 0.9 -> 1.0"| Tail["Transition Tail (Continuous Approach Blend)"]
    Rail --> TOD["interpolateTimeOfDay(0.0 -> 1.0): Dawn -> Dusk -> Night"]
    Rail --> Cam["sampleCameraPose(portrait / landscape / ultrawide)"]
    Cam --> Damp["Exponential Damping: 1 - exp(-k * dt)"]
    Rail --> TimeMap["railToVideoTime(rail) -> 0.00s to 40.00s (240 Frames)"]
    TimeMap --> Draw["Retina HiDPI Canvas Scrubber (DPR <= 2, Zero-Clear Guard)"]
    TOD --> Worlds["Scene Retention Window (Mount Active + Warm Next, Dispose Old)"]
```

### Video-to-Sprite-Sheet & Watermark Restoration Pipeline

```mermaid
flowchart TD
    MP4["Master 40s 720p MP4 (public/videos/master-journey.mp4)"] --> FFMPEG["ffmpeg Frame Extraction (6 fps = 240 Native 1280x720 Frames)"]
    FFMPEG --> MASK["Auto-Detect Corner Watermark Mask from Darkest Luminance Frame"]
    MASK --> SOR["80-Iteration Gauss-Seidel SOR Harmonic Laplace Inpainting + Micro Grain"]
    SOR --> PACK["Tile 2x2 Frames into 60 WebP Sprite Sheets (master-00..59.webp)"]
    PACK --> PRIORITY["Priority Loader: Eagerly Preloads All 14 Chapter-Anchor Sheets"]
    PRIORITY --> STREAM["Background Worker Batched Streaming (Remaining Sheets Every 8ms)"]
    STREAM --> CACHE["Module-Level ImageBitmap Cache (Instant Bidirectional Scrub)"]
```

---

## The 12-Chapter Experience & Lighting Arc

Configured cleanly in [`src/config/chapters.ts`](src/config/chapters.ts) with bespoke camera keyframes across **3 responsive aspect buckets** (`portrait < 0.75`, `landscape 0.75–1.9`, `ultrawide > 1.9`):

| # | Chapter | Slug | World Group | Span | Sticky | `timeOfDay` | Visual Experience & Interactive Feature |
|---|---|---|---|---|---|---|---|
| **01** | **A Golden Welcome** | `#opening` | `dawn` | `120vh` | No | `0.00 → 0.08` | Soft frosted burgundy card centered over Guruvayur dawn, leaning Bride & Groom fading on scroll, `Enter Invitation` audio unlock |
| **02** | **The Guruvayur Arrival** | `#guruvayur-arrival` | `dawn` | `160vh` | Yes | `0.08 → 0.22` | Exterior-inspired Kerala gabled gateway (*Kizhakkenada*), copper roof trim, gold *Dwajasthambham*, *Deepastambham*, *Nalambalam* silhouette |
| **03** | **The Sacred Threshold** | `#sacred-threshold` | `threshold` | `160vh` | Yes | `0.22 → 0.34` | Timber double doors, toggleable brass *Nilavilakku*, spring-damped temple bells + chime SFX, *Nirapara* paddy measure & *Thalappoli* |
| **04** | **The Kerala Heritage Hall** | `#heritage-hall` | `heritage-hall` | `170vh` | Yes | `0.34 → 0.46` | Timber *Nalukettu* hall with open *Nadumuttam* light shaft & scroll/gesture-driven unfurling *Kasavu* family scrolls |
| **05** | **Our Story** | `#our-story` | `courtyard` | `180vh` | Yes | `0.46 → 0.56` | Hanging sunlit Polaroid moments & WCAG-compliant focus-trapped modal gallery (arrows, swipe, Escape focus return) |
| **06** | **The Muhurtham** | `#muhurtham` | `courtyard` | `170vh` | Yes | `0.56 → 0.68` | Interactive 5-wick *Nilavilakku* reveal (`Date → Time → Bride → Groom → Venue`), IST countdown & UTC `.ics` / Google Calendar export |
| **07** | **The Wedding Celebrations** | `#celebrations` | `courtyard` | `140vh` | No | `0.68 → 0.74` | Five CSS-3D flip cards (*Nischayam*, *Family Celebrations*, *Muhurtham*, *Kalyana Sadya*, *Reception*) detailing authentic Hindu Kerala rituals & dress codes |
| **08** | **Guruvayur — The Venue** | `#venue` | `diorama` | `140vh` | Yes | `0.74 → 0.80` | Guruvayur East Nada venue details, direct Google Maps URL, expandable travel notes & separate celebration hall block |
| **09** | **The Kerala Sadya** | `#sadya` | `sadya` | `160vh` | Yes | `0.80 → 0.86` | Full overhead banana leaf Sadya banquet featuring pouring golden payasam, 19 documented courses in config & italic serif poetry |
| **10** | **Your RSVP** | `#rsvp` | `night` | `140vh` | No | `0.86 → 0.91` | Ornate rosewood-and-brass **Vintage Scroll** RSVP form with 700ms hold-to-seal gesture + keyboard submit & live store upsert |
| **11** | **Shower Your Blessings** | `#blessings` | `night` | `150vh` | Yes | `0.91 → 0.96` | *Kulam* night pond with jasmine petal burst overlay, throttled batch petal counter (`n ≤ 25`) & live blessing lamps |
| **12** | **A Thousand Lamps** | `#finale` | `night` | `160vh` | Yes | `0.96 → 1.00` | Centered gratitude over *Vilakkumadam* lamp wall, lit Deepastambham, distance-wave oil lamp ignition & `Return to the beginning` state reset |

---

## Design System & Visual Tokens

Defined cleanly via Tailwind v4 + CSS Custom Properties in [`app/globals.css`](app/globals.css) paired with self-hosted editorial typography via `next/font`:

| Token / Asset | Value / Family | Semantic Role |
|---|---|---|
| **Deep Crimson** | `#651C27` | Primary CTAs, ribbon accents, active interactive states |
| **Dark Maroon** | `#310E17` | Night backdrop, frosted editorial overlays, primary dark typography |
| **Antique Gold** | `#C49A45` | PBR metallic brass rules, borders, scroll rollers, key icons |
| **Champagne Gold** | `#E6C98A` | Lamp highlights, italic ampersand, luminous subtle labels |
| **Kasavu Ivory** | `#FFF8E9` | Main light surfaces, Celebration cards, text on dark scrims |
| **Warm Sand** | `#D9C5A0` | Secondary neutral surfaces & subtle warm borders |
| **Kerala Green** | `#344B35` | Tropical foliage motifs & verified confirmation accents |
| **Timber Brown** | `#493022` | Body text on ivory (`≥ 4.5:1` WCAG AA contrast) |
| **Display & Headings** | `Cormorant Garamond` | Hero names, chapter headings, poetic Sadya caption |
| **UI & Body** | `Hanken Grotesk` | High-legibility forms, buttons, travel notes, navigation |
| **Malayalam Script** | `Noto Serif Malayalam` | Opt-in regional labels wrapped cleanly with `lang="ml"` |

---

## Performance Budgets & Adaptive Quality Tiers

Startup hardware profiling ([`src/config/quality.ts`](src/config/quality.ts), [`src/engine/perfGovernor.ts`](src/engine/perfGovernor.ts)) assigns `low`, `mid`, or `high` rendering budgets, while `verify:assets` & `next build` enforce production payload caps:

| Parameter | `low` Tier | `mid` Tier (Default) | `high` Tier |
|---|---|---|---|
| **DPR Cap / Floor** | `1.0` / `0.75` | `1.5` / `0.9` | `2.0` / `1.0` |
| **Petal / Dust Particles** | `40` | `120` | `300` |
| **Finale Instanced Lamps** | `120` | `300` | `600` |
| **Shadow Maps** | `none` | `static` | `dynamic` |
| **Glow Strategy** | `none` | `emissive` | `bloom` |
| **Max Texture Size** | `1024 px` | `2048 px` | `2048 px` |
| **Antialiasing** | `false` | `true` | `true` |

### Fault Tolerance & Accessibility State Machine

```mermaid
stateDiagram-v2
    [*] --> VideoAndWebGL: Default Runtime (GL Worlds + 240 HD Video Frames)
    VideoAndWebGL --> PosterMode: WebGL Unavailable OR Context Lost Twice
    VideoAndWebGL --> ReducedMotion: OS prefers-reduced-motion OR Reduced Flag
    PosterMode --> VideoAndWebGL: WebGL Context Restored
    ReducedMotion --> InstantCrossfade: Disable Lenis Damping, Particles & Wave Loops
    PosterMode --> StaticChapterFallbacks: Render Chapter Posters + 2D Accessible Controls
```

---

## Backend API, Security & Persistence Architecture

### Storage Resolution Flow (`src/server/stores/index.ts`)

```mermaid
flowchart TD
    REQ["API Request (/api/rsvp or /api/blessings)"] --> RATE["Salted IP-Hash Rate Limiter"]
    RATE -->|"Within Quota"| ZOD["Zod .strict() Schema + Sanitizer + Honeypot Check"]
    ZOD --> ENV{"Check Remote Env Vars"}
    ENV -->|"UPSTASH_REDIS_*"| UP["Upstash Redis Store (storageKind: remote)"]
    ENV -->|"SUPABASE_*"| SB["Supabase Postgres Store (storageKind: remote)"]
    ENV -->|"None Set"| DISK{"Writable Disk?"}
    DISK -->|"Dev / Local"| FS["Local JSONL/JSON Store .data/ (storageKind: server-local)"]
    DISK -->|"Read-Only Serverless + Demo"| LS["Client browserDemoStore (storageKind: device-only)"]
    DISK -->|"Read-Only Serverless + Live"| ERR["HTTP 503 STORAGE_NOT_CONFIGURED"]
```

### API Reference

| Route | Method | Capability | Security & Abuse Protections |
|---|---|---|---|
| `/api/rsvp` | `POST` | Submit or update RSVP (`nameHash` idempotent upsert; declined RSVPs zero guest count & events) | Zod `.strict()` validation, honeypot field, 15 req/min IP-hash rate limit, length bounds |
| `/api/rsvp/export` | `GET` | Download RFC-4180 CSV spreadsheet of all RSVPs | Requires `Authorization: Bearer $ADMIN_TOKEN` |
| `/api/blessings` | `GET`, `POST` | Fetch latest blessings + petal count; submit blessing (`<= 140 chars`) or petal burst batch (`n <= 25`) | Rejects URLs, emails, phone numbers, profanity; `Cache-Control: no-store` |
| `/api/blessings/hide` | `POST` | Moderate / hide a blessing entry by ID | Requires `Authorization: Bearer $ADMIN_TOKEN` |
| `/api/health` | `GET` | Introspects `mode` (`demo`/`live`) & active adapter `storageKind` | Public safe health metadata |

---

## Cultural Authenticity & Editorial Safeguards

1. **Zero Deity Imagery or Inner Sanctum Recreation:** Depicts strictly exterior-inspired Guruvayur frontage (*Kizhakkenada*, *Deepastambham*, *Dwajasthambham*) and generic festive celebration courtyards.
2. **Authentic Kerala Architecture & Rituals:** Replaces Dravidian temple clichés with clay-tiled sloped roofs, timber *nalukettu* brackets, *kasavu* drapes, *nirapara*, and *nilavilakku* brass lamps.
3. **Conflicting Source Neutrality:** Avoids publishing disputed figures (e.g., 11 vs. 13 *deepastambham* tiers), respects Malayalam `verified: boolean` config flags, and keeps optional community rituals (`madhuramKodukkal`) cleanly configurable.
4. **Config-Driven Safety Gates:** `npm run check:live` blocks production publish if placeholder values remain in `live` mode, and `wa.me` links remain disabled until `whatsapp.verified === true`.

---

## Technology Stack

| Domain | Technologies | Purpose |
|---|---|---|
| **Core Framework** | Next.js `15.1.7` (App Router), React `19.3.1`, TypeScript `5.7.3` | SSR/SSG HTML-first rendering, serverless API route handlers, strict typing |
| **3D & Motion** | `three`, `@react-three/fiber`, `@react-three/drei`, `lenis`, `gsap`, `detect-gpu` | Persistent canvas lighting, ScrollTrigger rail, physics springs, GPU benchmarking |
| **State & Contracts** | `zustand`, `zod` | Synchronized UI/3D state and shared client-server input schemas |
| **Styling & Typography** | Tailwind CSS v4, `next/font` | CSS custom tokens, frosted scrims, CSS 3D card flips, self-hosted Latin/Malayalam fonts |
| **Media Tooling** | `ffmpeg`, `ffprobe`, Python 3 (`NumPy` / `Pillow`), `@gltf-transform/cli` | Frame extraction, harmonic inpainting, WebP sheet tiling, procedural GLB pipeline |
| **Quality & QA** | `vitest`, `playwright`, `@axe-core/playwright`, ESLint 9, `tsx` | Unit testing, headless Chromium E2E, WCAG audit, build asset ledger verification |
| **Cloud Infrastructure** | Vercel Hobby (Serverless + Edge CDN), Upstash Redis / Supabase | Zero-cost production hosting & serverless global database persistence |

---

## Project Structure

```text
├── app/
│   ├── api/                    # Route handlers (/rsvp, /rsvp/export, /blessings, /blessings/hide, /health)
│   ├── globals.css             # Tailwind v4 palette tokens, frosted scrims & vintage scroll styles
│   ├── layout.tsx              # Self-hosted Google fonts & metadata
│   └── page.tsx                # Semantic 12-chapter composition
├── docs/
│   ├── screenshots/            # Clean high-DPI desktop & mobile showcase PNGs
│   ├── ARCHITECTURE.md         # Architectural study & design decisions
│   ├── ASSETS.md               # Verified asset provenance documentation
│   ├── BACKEND.md              # Storage adapters & database schemas
│   ├── CONTENT-GUIDE.md        # Instructions to customize couple & event config
│   ├── PROGRESS.md             # Chronological build & audit log (Phases 0A–16)
│   └── RESEARCH.md             # Primary Kerala & Guruvayur cultural research
├── public/
│   ├── audio/                  # CC0 temple bell chime & dawn ambience WAVs
│   ├── images/                 # Couple cutouts & celebration card illustrations
│   ├── models/                 # Procedural nilavilakku.glb
│   ├── posters/                # 12 static fallback posters for Poster Mode
│   ├── textures/               # Verified Poly Haven CC0 wood, brass, tile, plaster PBR maps
│   └── videos/sheets/          # 60 native-HD 2x2 WebP sprite sheets (240 frames)
├── scripts/
│   ├── extract-video-sheets.mjs # MP4 -> WebP sprite sheets + Laplace watermark restoration
│   ├── verify-assets.ts        # Fails build if any /public file is missing from assets.json
│   └── check-live.ts           # Enforces placeholder cleanup prior to live wedding launch
├── src/
│   ├── chapters/               # 01-Opening.tsx .. 12-Finale.tsx editorial sections
│   ├── components/             # InvitationShell, ChapterNav, MuteToggle, JasminePetalOverlay, a11y/
│   ├── config/                 # wedding.config.ts, wedding.schema.ts, chapters.ts, quality.ts
│   ├── engine/                 # audio.ts, rail.ts, cameraPath.ts, lighting.ts, perfGovernor.ts, scrollSync.ts
│   ├── lib/                    # calendar.ts (IST -> UTC .ics + Google Calendar), time.ts, browserDemoStore.ts
│   ├── scenes/                 # ScrollVideoStage.tsx, PersistentCanvas.tsx & 7 R3F worlds
│   ├── server/                 # schemas, sanitize, moderation, rateLimit, idempotency, stores/
│   └── stores/                 # uiStore.ts (Zustand reactive state)
├── tests/
│   ├── unit/                   # 19 Vitest unit specs (stores, schemas, rail/camera engine, IST calendar)
│   └── e2e/                    # 5 Playwright + Axe + WebGL 3-loop GPU plateau specs
├── .env.example                # Environment variable template for Upstash / Supabase / Admin security
└── assets.json                 # Signed ledger of all 115 public assets & licences
```

---

## Automated Testing & Verification Matrix

| Check Command | Verification Scope | Latest Verified Result |
|---|---|---|
| `npm run verify:assets` | Audits 100% of `/public` files against `assets.json` licence ledger | **PASSED** (`115 registered assets, 115 files in /public`) |
| `npm run typecheck` | Strict TypeScript compilation (`tsc --noEmit`) | **PASSED** (`0 errors`) |
| `npm run lint` | ESLint 9 across Next.js & React rules | **PASSED** (`0 errors / warnings`) |
| `npm run test` | Vitest suite (`tests/unit/`: API stores, config schemas, rail/damping engine, IST `.ics` calendar) | **PASSED** (`4 files, 19/19 tests`) |
| `npm run build` | Production build & bundle analysis | **PASSED** (`First Load JS on /: 198 kB` — under `200 kB` budget) |
| `npm run test:e2e` | Playwright Chromium matrix (`390×844`, `768×1024`, `1440×900`, `2560×1080`), Axe WCAG 2.2 AA, Poster Mode, 3-loop WebGL memory plateau, 0 console errors | **PASSED** (`5/5 specs`) |

---

## Local Setup & Free Cloud Deployment

### 1. Local Development

```bash
git clone https://github.com/itsananyaaa/invitation.git
cd invitation
npm install
npm run ci          # Runs asset audit, typecheck, lint, and 19 unit tests
npm run dev         # Starts dev server at http://localhost:3000
```

> Append **`?debug=1`** in the browser to inspect real-time FPS, DPR, active quality tier, rail index, and GPU geometry/texture counts, or **`?poster=1`** to preview Poster Mode.

### 2. Free Cloud Hosting (Vercel Hobby + Upstash Redis)

1. Push/fork to GitHub and import into **[Vercel](https://vercel.com)** (**Free Hobby Tier** — native Next.js 15 support, zero credit card).
2. Create a free Redis database at **[Upstash Console](https://console.upstash.com)** and copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
3. Add the environment variables documented in [`.env.example`](.env.example) (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `ADMIN_TOKEN`, `RATE_LIMIT_SALT`, `NAME_HASH_SALT`) to Vercel Project Settings and redeploy — `/api/health` will switch cleanly to `storageKind: "remote"`.

---

## Licensing & Third-Party Attributions

### Music & Audio Acknowledgements
- **Background Classical Instrumental:** *"Most Beautiful Indian Wedding Classical Instrumental | Joyful Background Music | Sitar | Flute"* by **[ClassicalTune](https://www.youtube.com/@ClassicalTune)** — embedded and streamed directly via the official YouTube IFrame Player API ([watch on YouTube](https://www.youtube.com/watch?v=CqXjW27NlHs), Video ID `CqXjW27NlHs`). All musical rights remain with the original creator under the YouTube Standard License; no audio file from the video is downloaded or redistributed in this repository.
- **Temple Bell Chime & Dawn Ambience (`public/audio/bell-chime.wav`, `public/audio/dawn-ambience.wav`):** Original **CC0-1.0** synthesized WebAudio harmonic chimes and C-tanpura drone pad created in [`scripts/process-assets.py`](scripts/process-assets.py).

### Code, Fonts, Materials & Dependencies
- **Source Code:** Licensed under the **[MIT License](LICENSE)** (`Copyright © 2026 Ananya Biju`).
- **Full Ledger:** Verified mechanically against **`assets.json`** via `npm run verify:assets` and detailed in **[`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md)**:
  - **Typography:** Self-hosted **Cormorant Garamond**, **Hanken Grotesk**, and **Noto Serif Malayalam** under **SIL OFL 1.1**.
  - **PBR Materials:** Poly Haven textures (`dark_wood`, `clay_roof_tiles`, `clay_plaster`, `granite_tile_02`) under **CC0-1.0 Universal**.
  - **Animation Engine:** `gsap` governed by the **GSAP Standard "No Charge" License** alongside MIT npm dependencies (`next`, `react`, `three`, `@react-three/fiber`, `lenis`, `zustand`, `zod`).
  - **Sample Portraits & Demo Video:** Non-MIT showcase assets governed by [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md); replace sample couple media before launching a real wedding invitation.

---

## Author

Designed, architected, and built **100% solo** by **Ananya Biju**  
GitHub: **[@itsananyaaa](https://github.com/itsananyaaa)** · Contact: **`ananya.bijuks@gmail.com`** · Live Showcase: **[smrithi-ved-invitation.vercel.app](https://smrithi-ved-invitation.vercel.app)**
