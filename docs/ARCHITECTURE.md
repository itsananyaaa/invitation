# Architecture Overview

## Reference Study (`reference/`)

We studied `vikram-nila-wedding-showcase` (`README.md`, `prompts.md`, `pseudocode.md`, and screenshots) as a read-only architectural reference (excluded from build and git tracking via `.gitignore`).

### What Was Kept
- **Single Persistent WebGL Canvas:** One `<Canvas>` fixed behind semantic HTML sections (`aria-hidden="true"`), eliminating multi-canvas context overhead and visual resets.
- **Measured DOM Scroll Rail:** `rail(scrollY)` measures actual DOM section offsets (`start`, `stickyEnd`, `end`) on layout-ready and resize, mapping document scroll to `0..11.999` (plus `-1..0` intro approach) with sticky hold bands (`0 -> 0.9` sticky, `0.9 -> 1.0` exit tail).
- **Sampled & Damped Camera Path:** Keyframes sampled continuously across `rail` with frame-rate-independent exponential damping (`1 - exp(-k * dt)`), ensuring smooth bidirectional (forward and reverse) travel and jump navigation without pops.
- **Time-of-Day Arc:** Continuous `timeOfDay` uniform interpolating sky, fog, directional light, and emissive lamp intensities across the journey.
- **Staged World Lifecycle:** Mounting the active and next world ahead of the camera, warming shaders/textures in batches, and unmounting/disposing unshared GPU resources outside a retention window.
- **Sustained-Frame Performance Governor:** Adjusting DPR only after sustained slow or fast frame windows rather than reacting to single-frame spikes.
- **HTML-First Accessibility:** All headings, copy, links, gallery controls, RSVP form, and blessings feed live in native semantic HTML in reading order.

### What Was Improved
- **Cultural & Visual Architecture (Kerala Redesign):** Replaced Tamil architectural/ritual metaphors (stepped gopuram, kolam, granite mandapam, olai chuvadi, kuthuvilakku) with authentic Kerala exterior/celebration spaces: gabled timber-and-tile Kerala temple gateway (*Kizhakkenada*), bell-metal *deepastambham* + gold *dwajasthambham*, *nilavilakku* + *nirapara* + *thalappoli* threshold, timber *nalukettu* hall with open *nadumuttam* light shaft, *kasavu* cloth family scrolls, documented Kerala *sadya* serving order, *kulam* pond, and *vilakkumadam*-inspired finale lamp wall.
- **World Grouping:** Instead of 12 isolated chapter scenes, chapters share 7 persistent 3D worlds (`DawnWorld`, `ThresholdWorld`, `HeritageHallWorld`, `CourtyardWorld`, `DioramaWorld`, `SadyaWorld`, `NightWorld`) so transitions feel like moving through one cohesive Kerala landscape.
- **Central Typed Config & Demo Safety:** Single Zod-validated `wedding.config.ts` with explicit `demo()` wrappers, `mode: "demo" | "live"`, `verified` flags on Malayalam strings, and automated build/pre-live gates (`verify:assets`, `check:live`).
- **Honest Persistence Adapters:** Server-first `ReplyStore` and `BlessingStore` interfaces supporting `upstash`, `supabase`, `localFile` (dev-only), and `browserDemo` (read-only serverless fallback) with explicit `storageKind` reporting in UI copy.
- **Poster Mode & Context Loss Resilience:** First-class WebGL-off Poster Mode fallback and `webglcontextlost`/`webglcontextrestored` handling.

### What Was Dropped
- All Tamil-specific assets, scripts, copy, and Sketchfab/Zenodo CC BY-NC/SA references from the reference project.
- Post-processing library bloat (replaced with lightweight emissive/sprite glow and optional minimal bloom on `high` tier only).
