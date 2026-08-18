import { z } from "zod";

const slug = z
  .string()
  .min(1)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only");

export const brandSchema = z.object({
  name: z.string().min(1),
  slug,
});

export const categorySchema = z.object({
  name: z.string().min(1),
  slug,
  icon: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  parentId: z.string().uuid().nullable().optional(),
  navOrder: z.number().int().default(0),
});

export const specAttributeSchema = z.object({
  name: z.string().min(1),
  group: z.string().min(1),
});

export const productVariantSchema = z.object({
  id: z.string().uuid().optional(),
  sku: z.string().min(1),
  label: z.string().min(1),
  priceNpr: z.number().int().positive().nullable().optional(),
  stockQty: z.number().int().min(0).default(0),
});

export const productSpecSchema = z.object({
  attributeId: z.string().uuid(),
  value: z.string().min(1),
});

export const productSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  slug,
  description: z.string().nullable().optional(),
  brandId: z.string().uuid().nullable().optional(),
  categoryId: z.string().uuid(),
  basePriceNpr: z.number().int().positive(),
  mrpNpr: z.number().int().positive().nullable().optional(),
  warrantyText: z.string().nullable().optional(),
  highlights: z.array(z.string().min(1)).default([]),
  stockQty: z.number().int().min(0).default(0),
  featured: z.boolean().default(false),
  bestseller: z.boolean().default(false),
  isNew: z.boolean().default(false),
  onDeal: z.boolean().default(false),
  dealPriceNpr: z.number().int().positive().nullable().optional(),
  dealLabel: z.string().nullable().optional(),
  dealEndsAt: z.coerce.date().nullable().optional(),
  visibility: z.enum(["ACTIVE", "DRAFT", "OUT_OF_STOCK"]).default("DRAFT"),
  variants: z.array(productVariantSchema).default([]),
  specs: z.array(productSpecSchema).default([]),
});
