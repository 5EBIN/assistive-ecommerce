import { z } from "zod";

const deliverySchema = z.object({
  address: z.string().min(1),
  contactName: z.string().min(1),
  contactPhone: z.string().min(1),
  instructions: z.string().optional(),
});

export const checkoutSchema = z
  .object({
    deliveryRequested: z.boolean(),
    delivery: deliverySchema.optional(),
  })
  .refine((data) => !data.deliveryRequested || !!data.delivery, {
    message: "Delivery details are required when delivery is requested",
    path: ["delivery"],
  });
