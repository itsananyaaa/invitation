import { z } from "zod";
import { weddingConfig } from "@/config/wedding.config";

export const rsvpInputSchema = z
  .object({
    guestName: z.string().trim().min(1, "Please enter your name").max(80),
    attending: z.boolean(),
    guestCount: z.number().int().min(0).max(weddingConfig.rsvp.maxGuests),
    events: z.array(z.enum(weddingConfig.rsvp.events as [string, ...string[]])).max(10),
    mealPreference: z.string().trim().max(80).optional().default(""),
    dietary: z.string().trim().max(weddingConfig.rsvp.dietaryMaxLen).optional().default(""),
    message: z.string().trim().max(weddingConfig.rsvp.messageMaxLen).optional().default(""),
    clientRequestId: z.string().trim().min(6).max(64),
    website: z.string().max(120).optional().default(""),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.attending && data.guestCount < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["guestCount"],
        message: "Please select at least 1 guest when attending.",
      });
    }
  });

export type RsvpInput = z.infer<typeof rsvpInputSchema>;

export const blessingInputSchema = z.discriminatedUnion("type", [
  z
    .object({
      type: z.literal("petals"),
      n: z.number().int().min(1).max(25),
      clientRequestId: z.string().trim().min(4).max(64).optional(),
    })
    .strict(),
  z
    .object({
      type: z.literal("lamp"),
      text: z
        .string()
        .trim()
        .min(1, "Please write a short blessing before sending.")
        .max(weddingConfig.blessings.maxLen),
      name: z
        .string()
        .trim()
        .max(weddingConfig.blessings.nameMaxLen)
        .optional()
        .default(""),
      clientRequestId: z.string().trim().min(6).max(64),
      website: z.string().max(120).optional().default(""),
    })
    .strict(),
]);

export type BlessingInput = z.infer<typeof blessingInputSchema>;
