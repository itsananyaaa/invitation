import { z } from "zod";

export const malayalamTextSchema = z.object({
  text: z.string().min(1),
  verified: z.boolean(),
});

export interface DemoWrapped<T> {
  readonly value: T;
  readonly demo: true;
  readonly owner: string;
  readonly location: string;
}

export function demo<T>(value: T, owner: string, location: string): DemoWrapped<T> {
  return { value, demo: true, owner, location };
}

export function isDemoWrapped(x: unknown): x is DemoWrapped<unknown> {
  return (
    typeof x === "object" &&
    x !== null &&
    "demo" in x &&
    (x as { demo?: unknown }).demo === true &&
    "value" in x
  );
}

export function unwrap<T>(input: T | DemoWrapped<T>): T {
  return isDemoWrapped(input) ? input.value : input;
}

export function demoWrappedSchema<T extends z.ZodTypeAny>(inner: T) {
  return z.union([
    inner,
    z.object({
      value: inner,
      demo: z.literal(true),
      owner: z.string().min(1),
      location: z.string().min(1),
    }),
  ]);
}

export const personNameSchema = z.object({
  display: z.string().min(1),
  ml: malayalamTextSchema.optional(),
});

export const familyInfoSchema = z.object({
  father: demoWrappedSchema(z.string().min(1)),
  mother: demoWrappedSchema(z.string().min(1)),
  eldersLine: z.string().optional(),
  isPlaceholder: z.boolean(),
});

export const storyPhotoSchema = z.object({
  src: z.string().min(1).nullable(),
  alt: z.string().min(5, "Every story photo requires descriptive alt text"),
  caption: z.string().optional(),
  isPlaceholder: z.boolean(),
});

export const storyMomentSchema = z.object({
  id: z.string().min(1),
  title: demoWrappedSchema(z.string().min(1)),
  dateLabel: demoWrappedSchema(z.string().min(1)),
  copy: demoWrappedSchema(z.string().min(1)),
  isSample: z.boolean(),
  photos: z.array(storyPhotoSchema).min(1),
});

export const eventRecordSchema = z.object({
  id: z.string().min(1),
  title: z.object({
    en: z.string().min(1),
    ml: malayalamTextSchema.optional(),
  }),
  meaning: z.string().min(1),
  description: z.string().min(1),
  startISO: demoWrappedSchema(z.string().nullable()),
  endISO: demoWrappedSchema(z.string().nullable()),
  venueRef: z.enum(["temple", "celebration"]),
  dressCode: z.string().min(1),
  swatches: z
    .array(
      z.object({
        name: z.string().min(1),
        hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
      })
    )
    .min(1),
  tintHex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  image: z.string().min(1),
  optional: z.boolean(),
  visible: z.boolean(),
  capacityNote: z.string().optional(),
  highlights: z.array(z.string().min(1)).optional(),
});

export const sadyaDishSchema = z.object({
  id: z.string().min(1),
  en: z.string().min(1),
  ml: malayalamTextSchema.optional(),
  description: z.string().min(1),
  slot: z.object({
    x: z.number().min(-1.5).max(1.5),
    z: z.number().min(-1.0).max(1.0),
    scale: z.number().min(0.1).max(2.0),
    isLiquid: z.boolean().optional(),
    pourOverRice: z.boolean().optional(),
  }),
  photo: z.string().min(1),
  provenance: z.enum(["kerala-tourism-sadya-faq", "common-but-unsourced"]),
  enabled: z.boolean(),
});

export const travelNoteSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  body: z.string().min(1),
  verified: z.boolean(),
});

export const weddingConfigSchema = z.object({
  couple: z.object({
    bride: personNameSchema,
    groom: personNameSchema,
    welcomeLine: z.string().min(1),
    templeInvitationLine: z.string().min(1),
    closingLine: z.string().min(1),
  }),
  families: z.object({
    bride: familyInfoSchema,
    groom: familyInfoSchema,
  }),
  schedule: z.object({
    timezone: z.literal("Asia/Kolkata"),
    mode: z.enum(["demo", "live"]),
    muhurtham: z.object({
      startISO: demoWrappedSchema(z.string().nullable()),
      endISO: demoWrappedSchema(z.string().nullable()),
      demo: z.boolean(),
    }),
  }),
  venue: z.object({
    name: z.string().min(1),
    ml: malayalamTextSchema.optional(),
    addressLines: z.array(z.string().min(1)).min(1),
    mapsUrl: z.string().url(),
    celebrationVenue: z.object({
      name: demoWrappedSchema(z.string().min(1)),
      addressLines: z.array(z.string().min(1)).min(1),
      mapsUrl: z.string().url().nullable(),
      isPlaceholder: z.boolean(),
    }),
    travelNotes: z.array(travelNoteSchema),
    templeCapacityNote: z.object({
      show: z.boolean(),
      text: z.string(),
    }),
  }),
  contact: z.object({
    phone: z.object({
      display: demoWrappedSchema(z.string().min(1)),
      tel: demoWrappedSchema(z.string().min(1)),
      isPlaceholder: z.boolean(),
    }),
    whatsapp: z.object({
      number: z.string().nullable(),
      verified: z.boolean(),
      label: z.string().min(1),
    }),
  }),
  events: z.array(eventRecordSchema).min(1),
  story: z.array(storyMomentSchema),
  sadya: z.array(sadyaDishSchema).min(1),
  rsvp: z.object({
    maxGuests: z.number().int().min(1).max(12),
    events: z.array(z.string().min(1)).min(1),
    mealOptions: z.array(z.string().min(1)),
    dietaryMaxLen: z.number().int().min(50).max(1000),
    messageMaxLen: z.number().int().min(50).max(2000),
    deadlineISO: z.string().nullable(),
  }),
  blessings: z.object({
    maxLen: z.number().int().min(40).max(280),
    nameMaxLen: z.number().int().min(10).max(60),
    moderation: z.enum(["post", "pre"]),
    publicLimit: z.number().int().min(10).max(200),
  }),
  features: z.object({
    audio: z.boolean(),
    madhuramKodukkal: z.boolean(),
    pudavakodaVignette: z.boolean(),
    nischayam: z.boolean(),
    ashtamangalyam: z.boolean(),
  }),
  templeVisualConfig: z.object({
    // Source conflict: Kerala Tourism says 13 circular receptacles; IGNCA says 11 tiers.
    // Stored purely for stylised 3D geometry; never printed in public copy.
    deepastambhamTiers: z.number().int().min(9).max(15),
  }),
});

export type WeddingConfig = z.infer<typeof weddingConfigSchema>;
export type EventRecord = z.infer<typeof eventRecordSchema>;
export type StoryMoment = z.infer<typeof storyMomentSchema>;
export type SadyaDish = z.infer<typeof sadyaDishSchema>;
export type MalayalamText = z.infer<typeof malayalamTextSchema>;
