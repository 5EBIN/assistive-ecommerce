import { z } from "zod";

export const storeSettingsSchema = z.object({
  storeName: z.string().min(1),
  contactEmail: z.string().email().or(z.literal("")),
  contactPhone: z.string().max(30).optional().default(""),
  taxEnabled: z.boolean(),
  taxRate: z.number().min(0).max(100),
});
