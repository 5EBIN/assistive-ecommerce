import { z } from "zod";

export const bannerFieldsSchema = z.object({
  title: z.string().min(1),
  linkUrl: z.string().nullable().optional(),
  region: z.enum(["HERO", "SECONDARY", "PROMO"]).default("HERO"),
  sortOrder: z.coerce.number().int().default(0),
  active: z.preprocess((v) => v === "true" || v === true, z.boolean()).default(true),
});

export const staticPageSchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only"),
  title: z.string().min(1),
  body: z.string().min(1),
});
