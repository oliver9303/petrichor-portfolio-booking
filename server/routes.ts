import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBookingSchema, insertEventSchema, insertTimeSlotSchema, insertPortfolioItemSchema } from "@shared/schema";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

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

  app.get("/api/events", async (_req, res) => {
    try {
      const allEvents = await storage.getActiveEvents();
      res.json(allEvents);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getEvent(parseInt(req.params.id));
      if (!event) return res.status(404).json({ message: "Event not found" });
      res.json(event);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/events/:id/slots", async (req, res) => {
    try {
      const slots = await storage.getAvailableTimeSlots(parseInt(req.params.id));
      res.json(slots);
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

      const slot = await storage.getTimeSlot(parsed.data.slotId);
      if (!slot) {
        return res.status(404).json({ message: "Time slot not found" });
      }
      if (slot.bookedCount >= slot.capacity) {
        return res.status(400).json({ message: "This time slot is fully booked" });
      }

      const event = await storage.getEvent(parsed.data.eventId);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      const booking = await storage.createBooking(parsed.data);

      try {
        const stripe = await getUncachableStripeClient();

        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: "usd",
                product_data: {
                  name: `${event.title} - ${event.packageName}`,
                  description: `${slot.date} ${slot.startTime}-${slot.endTime}`,
                },
                unit_amount: event.priceInCents,
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          success_url: `${req.protocol}://${req.get("host")}/booking?status=success`,
          cancel_url: `${req.protocol}://${req.get("host")}/booking?status=cancelled`,
          customer_email: parsed.data.email,
          metadata: {
            bookingId: booking.id.toString(),
            eventId: parsed.data.eventId.toString(),
            slotId: parsed.data.slotId.toString(),
          },
        });

        await storage.updateBookingStatus(booking.id, "awaiting_payment", session.id);
        await storage.incrementSlotBookedCount(parsed.data.slotId);
        return res.json({ bookingId: booking.id, checkoutUrl: session.url });
      } catch (stripeError: any) {
        console.log("Stripe checkout not available, booking saved without payment:", stripeError.message);
      }

      res.json({ bookingId: booking.id, message: "Booking submitted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/events", async (_req, res) => {
    try {
      const allEvents = await storage.getEvents();
      res.json(allEvents);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/events", async (req, res) => {
    try {
      const parsed = insertEventSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid event data", errors: parsed.error.flatten() });
      }
      const event = await storage.createEvent(parsed.data);
      res.json(event);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/events/:id", async (req, res) => {
    try {
      const event = await storage.updateEvent(parseInt(req.params.id), req.body);
      if (!event) return res.status(404).json({ message: "Event not found" });
      res.json(event);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/events/:id", async (req, res) => {
    try {
      await storage.deleteEvent(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/events/:id/slots", async (req, res) => {
    try {
      const slots = await storage.getTimeSlots(parseInt(req.params.id));
      res.json(slots);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/slots", async (req, res) => {
    try {
      const parsed = insertTimeSlotSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid slot data", errors: parsed.error.flatten() });
      }
      const slot = await storage.createTimeSlot(parsed.data);
      res.json(slot);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/slots/:id", async (req, res) => {
    try {
      const slot = await storage.updateTimeSlot(parseInt(req.params.id), req.body);
      if (!slot) return res.status(404).json({ message: "Slot not found" });
      res.json(slot);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/slots/:id", async (req, res) => {
    try {
      await storage.deleteTimeSlot(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/bookings", async (_req, res) => {
    try {
      const allBookings = await storage.getBookings();
      res.json(allBookings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/portfolio", async (_req, res) => {
    try {
      const items = await storage.getPortfolioItems();
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/portfolio", async (req, res) => {
    try {
      const parsed = insertPortfolioItemSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid portfolio item data", errors: parsed.error.flatten() });
      }
      const item = await storage.createPortfolioItem(parsed.data);
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/admin/portfolio/:id", async (req, res) => {
    try {
      const item = await storage.updatePortfolioItem(parseInt(req.params.id), req.body);
      if (!item) return res.status(404).json({ message: "Portfolio item not found" });
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/admin/portfolio/:id", async (req, res) => {
    try {
      await storage.deletePortfolioItem(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  registerObjectStorageRoutes(app);

  return httpServer;
}
