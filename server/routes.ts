import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBookingSchema } from "@shared/schema";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/portfolio", async (_req, res) => {
    try {
      const items = await storage.getPortfolioItems();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/projects", async (_req, res) => {
    try {
      const allProjects = await storage.getProjects();
      res.json(allProjects);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(parseInt(req.params.id));
      if (!project) return res.status(404).json({ message: "Project not found" });
      res.json(project);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/packages", async (_req, res) => {
    try {
      const stripe = await getUncachableStripeClient();
      const products = await stripe.products.list({ limit: 10, active: true });
      const result = [];

      for (const product of products.data) {
        const prices = await stripe.prices.list({
          product: product.id,
          active: true,
          limit: 1,
        });
        result.push({
          id: product.id,
          name: product.name,
          description: product.description,
          metadata: product.metadata,
          prices: prices.data.map((p) => ({
            id: p.id,
            unitAmount: p.unit_amount,
            currency: p.currency,
          })),
        });
      }

      result.sort((a, b) => {
        const orderA = parseInt(a.metadata?.sortOrder || "99");
        const orderB = parseInt(b.metadata?.sortOrder || "99");
        return orderA - orderB;
      });

      res.json(result);
    } catch (error: any) {
      console.error("Error fetching packages:", error.message);
      res.json([]);
    }
  });

  app.get("/api/stripe/publishable-key", async (_req, res) => {
    try {
      const key = await getStripePublishableKey();
      res.json({ publishableKey: key });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/bookings", async (req, res) => {
    try {
      const parsed = insertBookingSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid booking data", errors: parsed.error.flatten() });
      }

      const booking = await storage.createBooking(parsed.data);

      try {
        const stripe = await getUncachableStripeClient();

        const products = await stripe.products.list({ limit: 10, active: true });
        const matchingProduct = products.data.find(
          (p) => p.name === parsed.data.packageName
        );

        if (matchingProduct) {
          const prices = await stripe.prices.list({
            product: matchingProduct.id,
            active: true,
            limit: 1,
          });

          if (prices.data.length > 0) {
            const session = await stripe.checkout.sessions.create({
              payment_method_types: ["card"],
              line_items: [
                {
                  price: prices.data[0].id,
                  quantity: 1,
                },
              ],
              mode: "payment",
              success_url: `${req.protocol}://${req.get("host")}/?booking=success`,
              cancel_url: `${req.protocol}://${req.get("host")}/?booking=cancelled`,
              customer_email: parsed.data.email,
              metadata: {
                bookingId: booking.id.toString(),
                eventDate: parsed.data.eventDate,
                eventType: parsed.data.eventType,
              },
            });

            await storage.updateBookingStatus(booking.id, "awaiting_payment", session.id);
            return res.json({ bookingId: booking.id, checkoutUrl: session.url });
          }
        }
      } catch (stripeError: any) {
        console.log("Stripe checkout not available, booking saved without payment:", stripeError.message);
      }

      res.json({ bookingId: booking.id, message: "Booking submitted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
