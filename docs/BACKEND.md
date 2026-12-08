# Backend & Persistence Architecture

## Storage Adapters (`src/server/stores/`)

1. **Upstash Redis (`upstashStore.ts`)** — activates when `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are set. Returns `storageKind: "remote"`.
2. **Supabase (`supabaseStore.ts`)** — activates when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set. Returns `storageKind: "remote"`.
   - Required tables: `rsvps` (`id`, `nameHash` unique, `clientRequestId`, `guestName`, `attending`, `guestCount`, `events`, `mealPreference`, `dietary`, `message`, `createdAt`, `updatedAt`), `blessings` (`id`, `text`, `name`, `clientRequestId`, `hidden`, `createdAt`), and `blessing_counter` (`id=1`, `count`).
3. **Local File Store (`fileStore.ts`)** — development/demo fallback writing `.data/rsvps.jsonl` and `.data/blessings.json`. Returns `storageKind: "server-local"`.
4. **Browser Demo Fallback (`src/lib/browserDemoStore.ts`)** — used in `mode: "demo"` when the server disk is read-only (e.g. serverless deployment without remote env vars). Returns `storageKind: "device-only"` and displays honest copy: `"Demo mode: saved on this device only, not sent to the family"`.

In `mode: "live"` with no remote adapter, `POST /api/rsvp` returns `503 { code: "STORAGE_NOT_CONFIGURED" }`.

## Environment Variables

| Variable | Purpose | Required in Live? |
|---|---|---|
| `UPSTASH_REDIS_REST_URL` | Upstash REST endpoint | Either Upstash or Supabase |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash REST bearer token | Either Upstash or Supabase |
| `SUPABASE_URL` | Supabase project URL | Either Upstash or Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) | Either Upstash or Supabase |
| `ADMIN_TOKEN` | Protects `GET /api/rsvp/export` and `POST /api/blessings/hide` | Yes |
| `RATE_LIMIT_SALT` | Salt for in-memory IP-hash rate limiting | Recommended |
| `NAME_HASH_SALT` | Salt for RSVP deduplication hash | Recommended |
