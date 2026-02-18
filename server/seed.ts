import { db } from "./db";
import { portfolioItems, projects } from "@shared/schema";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  const existing = await db.select().from(portfolioItems).limit(1);
  if (existing.length > 0) {
    console.log("Database already seeded");
    return;
  }

  console.log("Seeding database...");

  await db.insert(portfolioItems).values([
    {
      title: "Hyrox World Championship",
      description: "Capturing the intensity of elite athletes pushing their limits at the world stage.",
      type: "photo",
      imageUrl: "/images/portfolio-1.png",
      category: "Hyrox",
      featured: true,
      sortOrder: 1,
    },
    {
      title: "Athlete Profile",
      description: "Editorial portrait series showcasing the dedication behind the performance.",
      type: "photo",
      imageUrl: "/images/portfolio-2.png",
      category: "Portrait",
      featured: false,
      sortOrder: 2,
    },
    {
      title: "Corporate Gala Evening",
      description: "Elegant event coverage capturing candid moments and the atmosphere of the evening.",
      type: "photo",
      imageUrl: "/images/portfolio-3.png",
      category: "Events",
      featured: false,
      sortOrder: 3,
    },
    {
      title: "Ancient Forest at Dawn",
      description: "The quiet beauty of first light filtering through old-growth trees.",
      type: "photo",
      imageUrl: "/images/portfolio-4.png",
      category: "Nature",
      featured: true,
      sortOrder: 4,
    },
    {
      title: "Trail Race Highlight Reel",
      description: "Following athletes through mountain terrain as dawn breaks over the valley.",
      type: "video",
      imageUrl: "/images/portfolio-5.png",
      category: "Hyrox",
      featured: false,
      sortOrder: 5,
    },
    {
      title: "Behind the Scenes",
      description: "A look at the craft behind the lens \u2014 our production process in action.",
      type: "video",
      imageUrl: "/images/portfolio-6.png",
      category: "Commercial",
      featured: false,
      sortOrder: 6,
    },
  ]);

  await db.insert(projects).values([
    {
      title: "Hyrox World Championship 2024",
      description:
        "Full event coverage of the Hyrox World Championship in Nice, France. Over three days we captured the raw intensity, the tears, the triumphs, and the community that makes Hyrox unlike any other race. Delivered as a complete media package including 500+ edited photos and a 12-minute highlight film.",
      coverImage: "/images/portfolio-1.png",
      category: "Hyrox",
      date: "2024",
      images: ["/images/portfolio-5.png", "/images/portfolio-2.png"],
      client: "Hyrox GmbH",
    },
    {
      title: "Nordic Trail Series",
      description:
        "Season-long documentation of the Nordic Trail Running Series across Scandinavia. From the midnight sun races in northern Norway to the forest trails of southern Sweden, this project followed elite and amateur athletes through some of the most breathtaking landscapes in Europe.",
      coverImage: "/images/portfolio-5.png",
      category: "Sports",
      date: "2024",
      images: ["/images/portfolio-4.png"],
      client: "Nordic Trail Running",
    },
    {
      title: "Brand Film \u2014 Athletic Wear Co.",
      description:
        "A cinematic brand film for a premium athletic wear company. Shot across three locations over five days, combining athlete profiles, product showcases, and lifestyle footage into a cohesive narrative that captures the brand\u2019s spirit of relentless pursuit.",
      coverImage: "/images/portfolio-6.png",
      category: "Commercial",
      date: "2023",
      images: ["/images/portfolio-3.png"],
      client: "Athletic Wear Co.",
    },
  ]);

  console.log("Database seeded successfully");
}
