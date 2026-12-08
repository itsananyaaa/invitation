# Content & Configuration Guide

All user-visible copy, names, dates, contacts, photos, events, and ritual toggles live in [`src/config/wedding.config.ts`](../src/config/wedding.config.ts), validated by [`src/config/wedding.schema.ts`](../src/config/wedding.schema.ts).

## Switching from Demo Mode to Live Mode

1. Replace every `demo(value, owner, location)` wrapper with the real confirmed string or ISO timestamp.
2. Replace `families.bride` / `families.groom` placeholder names and set `isPlaceholder: false`.
3. Update `schedule.muhurtham.startISO` / `endISO` (must use `+05:30` for IST) and set `schedule.muhurtham.demo: false`.
4. Update `venue.celebrationVenue` and set `isPlaceholder: false`.
5. Update `contact.phone` (`isPlaceholder: false`) and `contact.whatsapp` (`number: "+91..."`, `verified: true`).
6. Set `schedule.mode: "live"` and run `npm run check:live`. The build gate fails if any demo/placeholder item remains.

## Replacing Couple Story Photos

1. Drop real couple photographs into `/public/photos/` (e.g., `/public/photos/moment-1.jpg`).
2. Register each file in `assets.json` (author, licence, `usedIn: ["chapter-5"]`, `localPath: "/photos/moment-1.jpg"`), then run `npm run verify:assets`.
3. Update `story[i].photos[0]` in `wedding.config.ts` with `src: "/photos/moment-1.jpg"`, descriptive `alt` text, and `isPlaceholder: false`.

## Verifying Malayalam Strings

Every Malayalam string has `{ text, verified }`. In production (`NODE_ENV === "production"`), strings with `verified: false` are hidden automatically. After a native Malayalam reader confirms each spelling, set `verified: true`.

## Optional Ritual & Note Toggles

- `features.madhuramKodukkal`: defaults to `false` (enable only if applicable to your families).
- `features.pudavakodaVignette`: defaults to `true`.
- `features.nischayam`: defaults to `true`.
- `venue.templeCapacityNote.show`: defaults to `false` (enable after confirming guest limits with Guruvayur Devaswom).
