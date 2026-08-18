import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const PERMISSION_KEYS = [
  "admin.access",
  "product.view",
  "product.create",
  "product.edit",
  "product.delete",
  "category.manage",
  "brand.manage",
  "spec.manage",
  "inventory.manage",
  "order.view",
  "order.update",
  "payment.view",
  "customer.view",
  "customer.block",
  "promotion.manage",
  "content.manage",
  "review.moderate",
  "report.view",
  "settings.manage",
];

async function main() {
  const permissions = await Promise.all(
    PERMISSION_KEYS.map((key) =>
      prisma.permission.upsert({
        where: { key },
        update: {},
        create: { key },
      })
    )
  );

  const superAdmin = await prisma.role.upsert({
    where: { name: "Super Admin" },
    update: {},
    create: { name: "Super Admin" },
  });

  await prisma.role.upsert({
    where: { name: "Customer" },
    update: {},
    create: { name: "Customer" },
  });

  await Promise.all(
    permissions.map((permission) =>
      prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: superAdmin.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: { roleId: superAdmin.id, permissionId: permission.id },
      })
    )
  );

  await prisma.setting.upsert({
    where: { key: "tax_enabled" },
    update: {},
    create: { key: "tax_enabled", value: "true" },
  });

  await prisma.setting.upsert({
    where: { key: "tax_rate" },
    update: {},
    create: { key: "tax_rate", value: "13" },
  });

  await seedCatalog();

  console.log("Seed complete: Super Admin role with", permissions.length, "permissions.");
}

async function seedCatalog() {
  // The whole store is electronics — top-level categories are the product
  // groups themselves (Laptops, Air Conditioners, ...), not a single
  // "Electronics" wrapper category.
  const topLevel = [
    { name: "Laptops", slug: "laptops", icon: "💻", navOrder: 0 },
    { name: "Air Conditioners", slug: "air-conditioners", icon: "❄️", navOrder: 1 },
    { name: "Mobiles", slug: "mobiles", icon: "📱", navOrder: 2 },
    { name: "Televisions", slug: "televisions", icon: "📺", navOrder: 3 },
    { name: "Audio", slug: "audio", icon: "🎧", navOrder: 4 },
    { name: "Tablets", slug: "tablets", icon: "📓", navOrder: 5 },
    { name: "Washing Machines", slug: "washing-machines", icon: "🧺", navOrder: 6 },
    { name: "Air Coolers", slug: "air-coolers", icon: "🌬️", navOrder: 7 },
    { name: "Smart Wearables", slug: "smart-wearables", icon: "⌚", navOrder: 8 },
    { name: "Small Appliances", slug: "small-appliances", icon: "🍳", navOrder: 9 },
    { name: "Refrigerators", slug: "refrigerators", icon: "🧊", navOrder: 10 },
  ];

  const created: Record<string, { id: string }> = {};
  for (const cat of topLevel) {
    created[cat.slug] = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, icon: cat.icon, navOrder: cat.navOrder, parentId: null },
      create: { name: cat.name, slug: cat.slug, icon: cat.icon, navOrder: cat.navOrder },
    });
  }
  const airConditioners = created["air-conditioners"];
  const laptops = created["laptops"];
  const televisions = created["televisions"];

  const splitAc = await prisma.category.upsert({
    where: { slug: "split-ac" },
    update: { parentId: airConditioners.id },
    create: { name: "Split AC", slug: "split-ac", parentId: airConditioners.id, navOrder: 0 },
  });

  // Older seed runs created a single "Electronics & Appliances" wrapper
  // category — remove it now that the groups above are top-level themselves.
  await prisma.category.deleteMany({ where: { slug: "electronics" } });

  const frostline = await prisma.brand.upsert({
    where: { slug: "frostline" },
    update: {},
    create: { name: "Frostline", slug: "frostline" },
  });
  const apple = await prisma.brand.upsert({
    where: { slug: "apple" },
    update: {},
    create: { name: "Apple", slug: "apple" },
  });
  const samsung = await prisma.brand.upsert({
    where: { slug: "samsung" },
    update: {},
    create: { name: "Samsung", slug: "samsung" },
  });

  const specDefs: { name: string; group: string }[] = [
    { name: "Model", group: "General" },
    { name: "Colour", group: "General" },
    { name: "Launch Year", group: "General" },
    { name: "Tonnage", group: "Operation" },
    { name: "Inverter Technology", group: "Operation" },
    { name: "Cooling Capacity", group: "Operation" },
    { name: "ISEER Value", group: "Operation" },
    { name: "Approx. Room Size", group: "Operation" },
    { name: "Noise Level", group: "Operation" },
    { name: "Refrigerant", group: "Operation" },
    { name: "Auto Clean Function", group: "Operation" },
    { name: "Indoor Unit (WxHxD)", group: "Dimensions & Warranty" },
    { name: "Net Weight", group: "Dimensions & Warranty" },
    { name: "Warranty", group: "Dimensions & Warranty" },
    { name: "In the Box", group: "Dimensions & Warranty" },
    { name: "Processor", group: "Performance" },
    { name: "RAM", group: "Performance" },
    { name: "Storage", group: "Performance" },
    { name: "Display", group: "Performance" },
    { name: "Screen Size", group: "Display" },
    { name: "Resolution", group: "Display" },
  ];

  const specs: Record<string, { id: string }> = {};
  for (const def of specDefs) {
    const existing = await prisma.specAttribute.findFirst({
      where: { name: def.name, group: def.group },
    });
    specs[def.name] = existing
      ? existing
      : await prisma.specAttribute.create({ data: def });
  }

  const ac = await prisma.product.upsert({
    where: { slug: "frostline-1-5-ton-inverter-split-ac" },
    update: {},
    create: {
      sku: "FL-18Q3TH",
      name: "Frostline 1.5 Ton 3 Star Inverter Split AC — 5-in-1 Convertible, Self-Clean",
      slug: "frostline-1-5-ton-inverter-split-ac",
      description:
        "Built for Nepal's hot summers, delivering steady cooling even at 52°C. The inverter compressor adjusts power continuously instead of switching on and off, keeping the room temperature stable while cutting electricity use.",
      brandId: frostline.id,
      categoryId: splitAc.id,
      basePriceNpr: 52990,
      mrpNpr: 72500,
      warrantyText: "5 Years (Manufacturer)",
      highlights: [
        "5-in-1 convertible cooling modes for year-round comfort",
        "Inverter compressor — quieter running and lower electricity bills",
        "52°C heavy-duty cooling, performs in extreme heat",
        "Self-clean function keeps the coil free of dust and odour",
      ],
      featured: true,
      bestseller: false,
      isNew: false,
      visibility: "ACTIVE",
      variants: { create: [{ sku: "FL-18Q3TH-1.5T", label: "1.5 Ton", stockQty: 1 }] },
    },
  });

  const acSpecValues: [string, string][] = [
    ["Model", "FL-18Q3TH"],
    ["Colour", "White"],
    ["Launch Year", "2026"],
    ["Tonnage", "1.5 Ton"],
    ["Inverter Technology", "Yes"],
    ["Cooling Capacity", "4800 W"],
    ["ISEER Value", "4.39"],
    ["Approx. Room Size", "111–150 sq.ft."],
    ["Noise Level", "40 dB"],
    ["Refrigerant", "R32"],
    ["Auto Clean Function", "Yes"],
    ["Indoor Unit (WxHxD)", "92 x 32 x 24 cm"],
    ["Net Weight", "38.3 kg"],
    ["Warranty", "5 Years (Manufacturer)"],
    ["In the Box", "Indoor unit, outdoor unit, remote, user manual"],
  ];
  for (const [attrName, value] of acSpecValues) {
    await prisma.productSpec.upsert({
      where: { productId_attributeId: { productId: ac.id, attributeId: specs[attrName].id } },
      update: { value },
      create: { productId: ac.id, attributeId: specs[attrName].id, value },
    });
  }

  const macbook = await prisma.product.upsert({
    where: { slug: "macbook-air-13-m3-256gb-midnight" },
    update: {},
    create: {
      sku: "MBA13-M3-256-MID",
      name: 'MacBook Air 13" M3, 256GB SSD, Midnight',
      slug: "macbook-air-13-m3-256gb-midnight",
      description: "Thin, fast and silent — the M3 chip handles everyday work and creative tasks without breaking a sweat.",
      brandId: apple.id,
      categoryId: laptops.id,
      basePriceNpr: 142990,
      mrpNpr: 159900,
      warrantyText: "1 Year (Manufacturer)",
      highlights: [
        "Apple M3 chip — fast, efficient, fanless design",
        "Up to 18 hours of battery life",
        "13.6-inch Liquid Retina display",
      ],
      stockQty: 3,
      featured: false,
      bestseller: true,
      isNew: true,
      visibility: "ACTIVE",
    },
  });

  const macbookSpecValues: [string, string][] = [
    ["Model", "MacBook Air 13 (M3)"],
    ["Colour", "Midnight"],
    ["Processor", "Apple M3 (8-core)"],
    ["RAM", "8GB unified memory"],
    ["Storage", "256GB SSD"],
    ["Display", "13.6-inch Liquid Retina"],
  ];
  for (const [attrName, value] of macbookSpecValues) {
    await prisma.productSpec.upsert({
      where: { productId_attributeId: { productId: macbook.id, attributeId: specs[attrName].id } },
      update: { value },
      create: { productId: macbook.id, attributeId: specs[attrName].id, value },
    });
  }

  const tv = await prisma.product.upsert({
    where: { slug: "samsung-55-crystal-4k-uhd-smart-tv" },
    update: {},
    create: {
      sku: "SS-55CU7000",
      name: '55" Crystal 4K UHD Smart TV',
      slug: "samsung-55-crystal-4k-uhd-smart-tv",
      description: "Vivid 4K picture with built-in smart apps — stream, browse and game on one screen.",
      brandId: samsung.id,
      categoryId: televisions.id,
      basePriceNpr: 68490,
      mrpNpr: 94000,
      warrantyText: "1 Year (Manufacturer)",
      highlights: ["Crystal 4K UHD processor", "Smart TV with built-in streaming apps", "Slim bezel design"],
      stockQty: 25,
      featured: false,
      bestseller: true,
      isNew: false,
      visibility: "ACTIVE",
    },
  });

  const tvSpecValues: [string, string][] = [
    ["Model", "55CU7000"],
    ["Screen Size", "55 inch"],
    ["Resolution", "3840 x 2160 (4K UHD)"],
  ];
  for (const [attrName, value] of tvSpecValues) {
    await prisma.productSpec.upsert({
      where: { productId_attributeId: { productId: tv.id, attributeId: specs[attrName].id } },
      update: { value },
      create: { productId: tv.id, attributeId: specs[attrName].id, value },
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
