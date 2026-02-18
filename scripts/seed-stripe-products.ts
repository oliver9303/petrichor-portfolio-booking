import { getUncachableStripeClient } from "../server/stripeClient";

async function seedStripeProducts() {
  const stripe = await getUncachableStripeClient();

  const existingProducts = await stripe.products.list({ limit: 10 });
  const existingNames = existingProducts.data.map((p) => p.name);

  const packagesToCreate = [
    {
      name: "Essential",
      description: "Perfect for smaller events and race day coverage. Includes 2 hours of coverage, 50 edited photos, online gallery, and digital delivery with 1 photographer.",
      price: 29900,
      metadata: {
        hours: "2",
        photos: "50",
        features: "Online gallery,Digital delivery,1 photographer",
        sortOrder: "1",
      },
    },
    {
      name: "Professional",
      description: "Complete coverage with photo and video for most events. Includes 4 hours of coverage, 100 edited photos, highlight video, online gallery, and digital delivery with 2 photographers.",
      price: 59900,
      metadata: {
        hours: "4",
        photos: "100",
        features: "Highlight video (3-5 min),Online gallery,Digital delivery,2 photographers",
        popular: "true",
        sortOrder: "2",
      },
    },
    {
      name: "Premium",
      description: "The full experience for major events and productions. Includes 8 hours of coverage, 200+ edited photos, full video edit, behind-the-scenes footage, online gallery, prints, and full production crew.",
      price: 99900,
      metadata: {
        hours: "8",
        photos: "200+",
        features: "Full video edit (8-12 min),Behind-the-scenes footage,Online gallery,Prints included,Full production crew",
        sortOrder: "3",
      },
    },
  ];

  for (const pkg of packagesToCreate) {
    if (existingNames.includes(pkg.name)) {
      console.log(`Product "${pkg.name}" already exists, skipping.`);
      continue;
    }

    const product = await stripe.products.create({
      name: pkg.name,
      description: pkg.description,
      metadata: pkg.metadata,
    });

    await stripe.prices.create({
      product: product.id,
      unit_amount: pkg.price,
      currency: "usd",
    });

    console.log(`Created product "${pkg.name}" with price $${pkg.price / 100}`);
  }

  console.log("Stripe products seeded successfully!");
}

seedStripeProducts().catch(console.error);
