# Smrithi & Ved — Guruvayur Kerala 3D Wedding Invitation

> **Sample Wedding Invitation Web Experience** · **Solo Project designed, researched, architected, and built end-to-end by [Ananya Biju (@itsananyaaa)](https://github.com/itsananyaaa)**

An editorial, continuous scroll-driven 3D and video-choreographed **Kerala Hindu wedding invitation showcase** inspired by **Guruvayur Sree Krishna Temple (Thrissur, Kerala)**. Built on **Next.js 15 (App Router)**, **React 19**, **TypeScript (strict)**, **Three.js / React Three Fiber**, **Lenis + GSAP ScrollTrigger**, and a full **Zod-validated persistence backend**, the site guides guests seamlessly across **12 uninterrupted chapters** from misty Guruvayur dawn to a thousand *vilakkumadam* courtyard lamps at night.

*(Note: Names, family details, dates, venues, and contacts in this repository represent a sample showcase configuration driven by `src/config/wedding.config.ts`.)*

---

## Visual Showcase

| Opening Hero (`1440×900` Desktop) | Opening Hero (`390×844` Mobile) |
| :---: | :---: |
| ![Opening Hero Desktop](docs/screenshots/01-opening-desktop.png) | <img src="docs/screenshots/09-opening-mobile.png" alt="Opening Hero Mobile" width="260" /> |
| *Deep burgundy frosted title card with leaning Bride & Groom cutouts over Guruvayur East Nada* | *Responsive portrait composition framing Guruvayur's gabled roof & chapter bar without horizontal overflow* |

| Our Story — Nalukettu Courtyard (`Ch 05`) | The Wedding Celebrations (`Ch 07`) |
| :---: | :---: |
| ![Our Story Polaroids](docs/screenshots/03-our-story.png) | ![The Wedding Celebrations Cards](docs/screenshots/05-celebrations.png) |
| *Hanging courtyard Polaroids paired with an accessible modal story gallery* | *Five interactive flip cards detailing Kerala Hindu wedding rituals & dress codes* |

| The Kalyana Sadya (`Ch 09`) | Vintage Scroll RSVP (`Ch 10`) |
| :---: | :---: |
| ![The Kalyana Sadya](docs/screenshots/06-sadya.png) | ![Vintage Scroll RSVP](docs/screenshots/07-rsvp-scroll.png) |
| *Lush overhead banana leaf feast with pouring payasam & poetic serif caption* | *Dark rosewood-and-brass heirloom scroll form with press-and-hold wax seal & live persistence* |

| Night Finale — Vilakkumadam Courtyard (`Ch 12`) |
| :---: |
| ![Night Finale Courtyard](docs/screenshots/08-finale-night.png) |
| *Lit Deepastambham, Vilakkumadam lamp wall, instanced flame wave, and Return to Beginning* |

---

## Project Origin & Solo Attribution

This showcase is a **100% solo sample wedding invitation project** authored by **Ananya Biju (`@itsananyaaa`)**. Every layer of the application—from cultural & architectural research on Guruvayur, asset licensing verification, AI video prompt engineering & Python harmonic watermark restoration, scroll physics & WebGL resource lifecycle management, responsive editorial UI, to server persistence, security hardening, accessibility auditing, and Playwright test suites—was independently conceived, implemented, and verified.

| Responsibility Area | Solo Author | Scope Delivered |
|---|---|---|
| **Cultural & Architectural Research** | Ananya Biju | Verified Guruvayur (*Kizhakkenada*, *Deepastambham*, *Dwajasthambham*, *Nalambalam*, *Vilakkumadam*), Kerala wedding rituals (*Nischayam*, *Lagna Patrika*, *Mothiram Maattal*, *Thalikettu*, *Pudavakoda*), and 19-course *Sadya* order (`docs/RESEARCH.md`). |
| **Visual Pipeline & Asset Hygiene** | Ananya Biju | 240-frame 720p WebP sprite-sheet extractor (`scripts/extract-video-sheets.mjs`), 80-iteration Gauss-Seidel SOR corner watermark removal, procedural `nilavilakku.glb` builder, and build-time asset licence validator (`scripts/verify-assets.ts`). |
| **3D & Scroll Engine** | Ananya Biju | Dual-layer backdrop (`ScrollVideoStage` + `PersistentCanvas`), DOM-measured scroll rail (`src/engine/rail.ts`), Catmull-Rom/Hermite camera sampler, quality tiers (`src/config/quality.ts`), sustained-frame DPR governor, and WebGL-off Poster Mode. |
| **Editorial UI & Accessibility** | Ananya Biju | HTML-first 12-chapter layout, WCAG 2.2 AA navigation, focus-trapped Story modal, interactive Muhurtham wicks & IST `.ics` export, Vintage Scroll RSVP, and Kulam Blessings feed. |
| **Backend & Security Engineering** | Ananya Biju | Pluggable storage adapters (`upstashStore`, `supabaseStore`, `fileStore`, `browserDemo`), Zod `.strict()` schemas, honeypot protection, salted IP rate-limiting, normalized-name deduplication, and `ADMIN_TOKEN` CSV export/moderation. |
| **QA, Testing & Performance** | Ananya Biju | Vitest unit suites (19/19 tests), Playwright E2E + Axe WCAG audit + 3-loop WebGL memory plateau verification (5/5 specs), responsive matrix verification across desktop/tablet/phone. |

---

## System Architecture

### High-Level Layered Architecture

```mermaid
flowchart TB
    subgraph Client["Client Runtime (Next.js 15 App Router + React 19)"]
        HTML["HTML-First 12 Chapters (Semantic DOM, ARIA, Keyboard Nav)"]
        LENIS["ScrollEngine (Lenis + GSAP ScrollTrigger + Rail Sampler)"]
        STORE["Zustand UI Store (Rail, TimeOfDay, QualityTier, Mute, Interactions)"]
        AUDIO["InvitationAudioManager (YouTube CqXjW27NlHs + WAV + WebAudio Chime)"]

        subgraph Backdrop["Dual-Stage Persistent Backdrop"]
            VIDEO["ScrollVideoStage (240 HD Frames across 60 WebP Sprite Sheets)"]
            CANVAS["PersistentCanvas (Three.js / R3F 7 Grouped Worlds + Poster Fallback)"]
        end
    end

    subgraph Security["Validation & API Boundary (Route Handlers)"]
        API_RSVP["POST /api/rsvp & GET /api/rsvp/export"]
        API_BLESS["GET/POST /api/blessings & POST /api/blessings/hide"]
        API_HEALTH["GET /api/health"]
        GUARD["Zod .strict() · Honeypot · Sanitizer · IP-Hash Rate Limit · Idempotency"]
    end

    subgraph Adapters["Pluggable Storage Adapters (src/server/stores/)"]
        UPSTASH["upstashStore.ts (Remote REST Redis)"]
        SUPA["supabaseStore.ts (Remote Postgres)"]
        FILE["fileStore.ts (Dev Local .data/)"]
        BROWSER["browserDemoStore.ts (Read-only LocalStorage Fallback)"]
    end

    HTML --> LENIS
    LENIS --> STORE
    STORE --> VIDEO
    STORE --> CANVAS
    STORE --> AUDIO
    HTML -->|"Validated Submissions"| Security
    Security --> GUARD
    GUARD --> Adapters
```

---

## Continuous Scroll Engine & Dual Backdrop Flow

### Scroll-to-Visual State Pipeline

The site replaces abrupt page breaks with a single continuous vertical scroll track measured directly from rendered chapter DOM bounds:

```mermaid
flowchart LR
    Scroll["Window Scroll (scrollY)"] --> Rail["measureRail(scrollY): -1.0 to 11.999"]
    Rail --> Split{"Sticky Band or Exit Tail?"}
    Split -->|"t: 0.0 -> 0.9"| Sticky["Sticky Progress (Chapter Focus + Interactive Props)"]
    Split -->|"t: 0.9 -> 1.0"| Tail["Transition Tail (Blend Toward Next Chapter)"]
    Rail --> TOD["interpolateTimeOfDay(0.0 -> 1.0)"]
    Rail --> Cam["sampleCameraPose(AspectBucket: portrait / landscape / ultrawide)"]
    Cam --> Damp["Frame-Rate-Independent Damping: 1 - exp(-k * dt)"]
    Rail --> TimeMap["railToVideoTime(rail) -> 0.00s to 40.00s (240 Frames)"]
    TimeMap --> Draw["Retina Canvas Scrubber (DPR <= 2, Zero-Clear Anti-Flicker)"]
    TOD --> Worlds["Lighting & World Retention Manager (Mount Current + Pre-Warm Next)"]
```

### Video-to-Sprite-Sheet & Watermark Restoration Pipeline

To eliminate H.264 keyframe stutter during forward and bidirectional reverse scrolling, `scripts/extract-video-sheets.mjs` converts the master 40-second journey (`public/videos/master-journey.mp4`) into **240 native `1280×720` frames packed into 60 `2×2` WebP sprite sheets** (`public/videos/sheets/master-00..59.webp` at `0.92` quality):

```mermaid
flowchart TD
    MP4["Master 40s MP4 Video (public/videos/master-journey.mp4)"] --> FFMPEG["ffmpeg / ffprobe Frame Extraction (6 fps = 240 Native 1280x720 Frames)"]
    FFMPEG --> MASK["Auto-Detect Corner Watermark Mask from Darkest Luminance Frame"]
    MASK --> SOR["80-Iteration Gauss-Seidel SOR Harmonic Laplace Inpainting + Micro Film-Grain Match"]
    SOR --> PACK["Pack 4 Frames per 2560x1440 WebP Sprite Sheet (master-00..59.webp)"]
    PACK --> PRIORITY["Client Priority Loader: Preloads Chapter Anchor Sheets Immediately"]
    PRIORITY --> STREAM["Background Worker Batched Streaming (Remaining Sheets Every 8ms)"]
    STREAM --> CACHE["Module-Level ImageBitmap / HTMLImageElement Cache (Instant Bidirectional Scrub)"]
```

---

## The 12-Chapter Journey & Lighting Arc

Configured cleanly in `src/config/chapters.ts` with dedicated camera keyframes across **3 aspect buckets** (`portrait < 0.75`, `landscape 0.75–1.9`, `ultrawide > 1.9`):

| # | Chapter Title | Slug | World Group | Span (`vh`) | Sticky | `timeOfDay` | Key Experience & Cultural Highlight |
|---|---|---|---|---|---|---|---|
| **01** | **A Golden Welcome** | `#opening` | `dawn` | `120` | `No` | `0.00 → 0.08` | Reddish-burgundy frosted card, flanking Bride & Groom cutouts fading on scroll, `Enter Invitation` audio unlock |
| **02** | **The Guruvayur Arrival** | `#guruvayur-arrival` | `dawn` | `160` | `Yes` | `0.08 → 0.22` | Exterior Kerala gabled gateway (*Kizhakkenada*), copper roof trim, gold *Dwajasthambham*, *Deepastambham* |
| **03** | **The Sacred Threshold** | `#sacred-threshold` | `threshold` | `160` | `Yes` | `0.22 → 0.34` | Timber double doors, toggleable brass *Nilavilakku*, swinging bells + chime, *Nirapara*, *Thalappoli* |
| **04** | **The Kerala Heritage Hall** | `#heritage-hall` | `heritage-hall` | `170` | `Yes` | `0.34 → 0.46` | Timber *Nalukettu* courtyard (*Nadumuttam*) light shafts & unfurling *Kasavu* family scrolls |
| **05** | **Our Story** | `#our-story` | `courtyard` | `180` | `Yes` | `0.46 → 0.56` | Hanging courtyard Polaroid cards & focus-trapped modal gallery (keyboard/swipe navigation) |
| **06** | **The Muhurtham** | `#muhurtham` | `courtyard` | `170` | `Yes` | `0.56 → 0.68` | 5-wick interactive *Nilavilakku* reveal (`Date → Time → Bride → Groom → Venue`), IST countdown & `.ics` / Google Calendar export |
| **07** | **The Wedding Celebrations** | `#celebrations` | `courtyard` | `140` | `No` | `0.68 → 0.74` | 5 interactive CSS-3D flip cards (*Nischayam*, *Family Celebrations*, *Muhurtham*, *Sadya*, *Reception*) with Kerala Hindu ritual details |
| **08** | **Guruvayur — The Venue** | `#venue` | `diorama` | `140` | `Yes` | `0.74 → 0.80` | Card-free Guruvayur East Nada venue info, Google Maps link, expandable travel notes, separate reception hall details |
| **09** | **The Kerala Sadya** | `#sadya` | `sadya` | `160` | `Yes` | `0.80 → 0.86` | Full overhead *Sadya* banana leaf banquet (19 documented dishes from *Upperi* to *Palada Payasam*) & italic serif poetry |
| **10** | **Your RSVP** | `#rsvp` | `night` | `140` | `No` | `0.86 → 0.91` | Ornate rosewood-and-brass **Vintage Scroll** form with 700ms press-and-hold wax seal + live database persistence |
| **11** | **Shower Your Blessings** | `#blessings` | `night` | `150` | `Yes` | `0.91 → 0.96` | *Kulam* night pond with jasmine petal burst emitter (`JasminePetalOverlay`), batched counts & public blessing lamps |
| **12** | **A Thousand Lamps** | `#finale` | `night` | `160` | `Yes` | `0.96 → 1.00` | *Vilakkumadam*-inspired lamp wall, distance-wave oil lamp ignition, closing gratitude & `Return to the beginning` reset |

---

## Adaptive Performance, Quality Tiers & Fallbacks

Hardware capabilities are benchmarked at startup (`src/config/quality.ts`, `src/engine/perfGovernor.ts`), dynamically scaling rendering load without jank:

| Setting | `low` Tier | `mid` Tier (Default) | `high` Tier |
|---|---|---|---|
| **DPR Cap / Floor** | `1.0` / `0.75` | `1.5` / `0.9` | `2.0` / `1.0` |
| **Petal / Dust Particles** | `40` | `120` | `300` |
| **Finale Instanced Lamps** | `120` | `300` | `600` |
| **Shadow Strategy** | `none` | `static` | `dynamic` |
| **Glow Effect** | `none` | `emissive` | `bloom` |
| **Max Texture Dimension** | `1024 px` | `2048 px` | `2048 px` |
| **Antialiasing** | `false` | `true` | `true` |

### Fault Tolerance & Reduced Motion State Machine

```mermaid
stateDiagram-v2
    [*] --> VideoAndWebGL: Default Runtime (GL + 240 HD Video Frames)
    VideoAndWebGL --> PosterMode: WebGL Unavailable OR Context Lost Twice
    VideoAndWebGL --> ReducedMotion: OS prefers-reduced-motion OR Manual Toggle
    PosterMode --> VideoAndWebGL: WebGL Context Restored
    ReducedMotion --> InstantCrossfade: Disable Lenis Damping, Particles & Wave Loops
    PosterMode --> StaticChapterFallbacks: Render Chapter Posters + 2D Accessible Controls
```

---

## Backend Persistence, Security & Storage Flow

### Storage Resolution Flow (`src/server/stores/index.ts`)

```mermaid
flowchart TD
    REQ["API Request (/api/rsvp or /api/blessings)"] --> RATE["Salted IP-Hash Rate Limiter"]
    RATE -->|"Allowed"| ZOD["Zod .strict() Validation + Text Sanitizer + Honeypot Check"]
    ZOD --> ENV{"Check Remote Env Vars"}
    ENV -->|"UPSTASH_REDIS_*"| UP["Upstash Redis Store (storageKind: remote)"]
    ENV -->|"SUPABASE_*"| SB["Supabase Store (storageKind: remote)"]
    ENV -->|"None Set"| DISK{"Writable Disk?"}
    DISK -->|"Dev / Writable"| FS["Local JSONL/JSON Store .data/ (storageKind: server-local)"]
    DISK -->|"Serverless Read-Only + demo mode"| LS["Client browserDemoStore (storageKind: device-only)"]
    DISK -->|"Serverless Read-Only + live mode"| ERR["HTTP 503 STORAGE_NOT_CONFIGURED"]
```

### API Endpoints

| Endpoint | Methods | Purpose | Protections |
|---|---|---|---|
| `/api/rsvp` | `POST` | Submit or update a guest RSVP (`nameHash` idempotent upsert) | Zod `.strict()`, honeypot check, 15 req/min IP-hash rate limit, length bounds |
| `/api/rsvp/export` | `GET` | Download RFC-4180 CSV export of all RSVPs | `Authorization: Bearer $ADMIN_TOKEN` required |
| `/api/blessings` | `GET`, `POST` | Fetch latest blessings + shared petal count; post blessings or petal batches (`n <= 25`) | Rejects URLs, emails, phone numbers, basic profanity; `Cache-Control: no-store` |
| `/api/blessings/hide` | `POST` | Hide a public blessing by ID | `Authorization: Bearer $ADMIN_TOKEN` required |
| `/api/health` | `GET` | Returns configured mode (`demo`/`live`) & active storage adapter `kind` | Read-only status metadata |

### Environment Variables

| Variable | Description | Required in Production (`live`)? |
|---|---|---|
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Enables Upstash Redis REST adapter | Either Upstash or Supabase |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | Enables Supabase Postgres adapter (`rsvps`, `blessings`, `blessing_counter`) | Either Upstash or Supabase |
| `ADMIN_TOKEN` | Bearer token for CSV export & blessing moderation | Yes |
| `RATE_LIMIT_SALT` | Cryptographic salt for in-memory IP hashing | Recommended |
| `NAME_HASH_SALT` | Cryptographic salt for RSVP upsert deduplication | Recommended |

---

## Cultural Authenticity & Editorial Safeguards

1. **No Sanctum or Deity Depiction:** Represents only Guruvayur's **exterior-inspired** architectural frontage (*Kizhakkenada*, *Deepastambham*, *Dwajasthambham*) and generic celebratory courtyard spaces.
2. **Strict Kerala vs. Tamil Architectural Distinction:** Deliberately excludes Dravidian stepped *gopurams*, granite colonnades, Tamil *olai* scrolls, and floor *kolams* in favour of gabled clay-tiled roofs, timber *nalukettu* brackets, *kasavu* weaves, *nirapara*, and *nilavilakku* lamps.
3. **Unverified Folklore Controls:** Avoids stating conflicting historical numbers (such as the 11 vs. 13 *deepastambham* tiers) or unproven customs in public copy; Malayalam strings carry explicit `verified: boolean` flags (`src/config/wedding.schema.ts`), and `madhuramKodukkal` is off by default.
4. **Honest Storage & Safe Contacts:** UI confirmation messages reflect `storageKind` truthfully, while live mode checks (`npm run check:live`) prevent shipping placeholder dates or contacts (`wa.me` links never render unless `whatsapp.verified === true`).

---

## Technology Stack

| Layer | Technology | Version / Role |
|---|---|---|
| **Framework & Language** | Next.js (App Router) + React + TypeScript | `15.1.7` · `19.3.1` · `TS 5.7.3` (`strict`) |
| **3D Graphics & Rendering** | `three` · `@react-three/fiber` · `@react-three/drei` · `detect-gpu` | Persistent single canvas, 7 worlds, instanced props |
| **Scroll & Animation** | `lenis` · `gsap` (ScrollTrigger) | Smooth physical wheel damping & timeline sync |
| **State & Validation** | `zustand` · `zod` | Central UI/interaction state + shared client/server validation |
| **Styling & Fonts** | Tailwind CSS v4 · `next/font` | Self-hosted `Cormorant Garamond`, `Hanken Grotesk`, `Noto Serif Malayalam` |
| **Media & Assets** | `ffmpeg` / Python / `@gltf-transform/cli` | Frame extraction, harmonic inpaint, procedural `nilavilakku.glb` |
| **Testing & A11y** | Vitest · Playwright · `@axe-core/playwright` | Unit tests, browser E2E, WCAG 2.2 AA verification |

---

## Project Directory Structure

```text
├── app/
│   ├── api/
│   │   ├── blessings/          # GET/POST public blessings & /hide admin moderation
│   │   ├── health/             # Health & storage adapter introspection
│   │   └── rsvp/               # POST upsert & /export admin CSV download
│   ├── globals.css             # Tailwind v4 design tokens, frosted scrims & vintage scroll CSS
│   ├── layout.tsx              # Root layout & self-hosted Latin/Malayalam fonts
│   └── page.tsx                # Semantic HTML-first 12-chapter composition
├── docs/
│   ├── screenshots/            # Clean desktop & mobile showcase PNGs
│   ├── ARCHITECTURE.md         # Reference analysis & architectural decisions
│   ├── ASSETS.md               # Verified asset sourcing notes
│   ├── BACKEND.md              # Storage adapters & schema notes
│   ├── CONTENT-GUIDE.md        # Instructions to customize couple/event config
│   ├── PROGRESS.md             # Phase-by-phase verification log
│   └── RESEARCH.md             # Sourced Guruvayur & Kerala wedding cultural research
├── public/
│   ├── audio/                  # CC0 temple bell & ambience audio fallback
│   ├── images/                 # Couple transparent cutouts & celebration card artwork
│   ├── models/                 # nilavilakku.glb (upgradeable 3D brass lamp)
│   ├── posters/                # 12 static fallback posters for Poster Mode
│   ├── textures/               # Verified Poly Haven CC0 wood, brass, tile, plaster PBR maps
│   └── videos/sheets/          # 60 native-HD 2x2 WebP sprite sheets (240 frames)
├── scripts/
│   ├── extract-video-sheets.mjs # MP4 -> WebP sprite sheets + harmonic watermark removal
│   ├── verify-assets.ts        # Enforces 100% /public asset registration & licence check
│   └── check-live.ts           # Blocks production publish while demo placeholders exist
├── src/
│   ├── chapters/               # 01-Opening.tsx .. 12-Finale.tsx chapter components
│   ├── components/             # InvitationShell, ChapterNav, MuteToggle, JasminePetalOverlay, a11y/
│   ├── config/                 # wedding.config.ts, wedding.schema.ts, chapters.ts, quality.ts
│   ├── engine/                 # audio.ts, rail.ts, cameraPath.ts, lighting.ts, perfGovernor.ts, scrollSync.ts
│   ├── lib/                    # calendar.ts (.ics + Google Calendar UTC), time.ts, format.ts, browserDemoStore.ts
│   ├── scenes/                 # ScrollVideoStage.tsx, PersistentCanvas.tsx & 7 R3F world modules
│   ├── server/                 # schemas, sanitize, moderation, rateLimit, idempotency, stores/
│   └── stores/                 # uiStore.ts (Zustand state)
├── tests/
│   ├── unit/                   # api-stores, config, engine, time-calendar (19 tests)
│   └── e2e/                    # invitation.spec.ts & webgl-audit.spec.ts (5 specs)
└── assets.json                 # Signed asset provenance & licence ledger (115 registered entries)
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20` and **npm**
- *(Optional, for rebuilding video sprite sheets)* `ffmpeg`, `ffprobe`, Python 3 + Pillow/NumPy

### Local Installation & Run

```bash
# 1. Clone the repository
git clone https://github.com/itsananyaaa/invitation.git
cd invitation

# 2. Install dependencies
npm install

# 3. Verify registered assets, TypeScript, ESLint, and unit tests
npm run ci

# 4. Run development server (or production build + start)
npm run dev
# Or production:
npm run build && npm run start
```

Open **`http://localhost:3000`** in your browser. Append `?debug=1` to inspect live Three.js FPS, active quality tier, DPR, scroll rail position, and GPU geometry/texture counts.

---

## NPM Scripts & Verification Commands

| Command | Action | Latest Verified Output |
|---|---|---|
| `npm run verify:assets` | Audits every file in `/public` against `assets.json` | `PASSED (115 registered assets, 115 files in /public)` |
| `npm run typecheck` | Runs `tsc --noEmit` in strict mode | `0 errors` |
| `npm run lint` | Runs `eslint .` across Next.js & TS sources | `0 warnings / errors` |
| `npm run test` | Runs Vitest suite (`tests/unit/`) | `4 test files, 19/19 tests passed` |
| `npm run build` | Verifies assets & produces optimized production bundle | `First Load JS on /: 197 kB` (`< 200 kB` budget) |
| `npm run test:e2e` | Runs Playwright E2E, Axe WCAG 2.2 AA & 3-loop WebGL memory audit | `5/5 specs passed` |
| `npm run check:live` | Fails if any `demo` / `isPlaceholder` flag remains when deploying live | Gate script active |

---

## Author

Created with care as a solo showcase project by **Ananya Biju** ([@itsananyaaa](https://github.com/itsananyaaa) · `ananya.bijuks@gmail.com`).
