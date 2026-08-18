import { z } from "zod";

export const couponSchema = z
  .object({
    code: z
      .string()
      .min(1)
      .transform((v) => v.trim().toUpperCase()),
    type: z.enum(["PERCENT", "FIXED"]),
    value: z.number().int().positive(),
    startsAt: z.coerce.date().nullable().optional(),
    expiresAt: z.coerce.date().nullable().optional(),
    usageLimit: z.number().int().positive().nullable().optional(),
    minSpendNpr: z.number().int().positive().nullable().optional(),
    active: z.boolean().default(true),
  })
  .refine((data) => data.type !== "PERCENT" || data.value <= 100, {
    message: "Percent discount cannot exceed 100",
    path: ["value"],
  });
