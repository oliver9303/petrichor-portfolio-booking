import {
  portfolioItems,
  projects,
  bookings,
  events,
  eventTimeSlots,
  type InsertPortfolioItem,
  type InsertProject,
  type InsertBooking,
  type InsertEvent,
  type InsertTimeSlot,
  type PortfolioItem,
  type Project,
  type Booking,
  type Event,
  type EventTimeSlot,
} from "@shared/schema";
import { db } from "./db";
import { eq, sql, asc, and, gt } from "drizzle-orm";

export interface IStorage {
  getPortfolioItems(): Promise<PortfolioItem[]>;
  getPortfolioItemsByCategory(category: string): Promise<PortfolioItem[]>;
  getPortfolioItem(id: number): Promise<PortfolioItem | undefined>;
  createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem>;
  updatePortfolioItem(id: number, data: Partial<InsertPortfolioItem>): Promise<PortfolioItem | undefined>;
  deletePortfolioItem(id: number): Promise<void>;

  getProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;

  getEvents(): Promise<Event[]>;
  getActiveEvents(): Promise<Event[]>;
  getEvent(id: number): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: number, data: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: number): Promise<void>;

  getTimeSlots(eventId: number): Promise<EventTimeSlot[]>;
  getAvailableTimeSlots(eventId: number): Promise<EventTimeSlot[]>;
  getTimeSlot(id: number): Promise<EventTimeSlot | undefined>;
  createTimeSlot(slot: InsertTimeSlot): Promise<EventTimeSlot>;
  updateTimeSlot(id: number, data: Partial<InsertTimeSlot>): Promise<EventTimeSlot | undefined>;
  deleteTimeSlot(id: number): Promise<void>;
  incrementSlotBookedCount(slotId: number): Promise<void>;

  getBookings(): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingStatus(id: number, status: string, stripeSessionId?: string): Promise<Booking | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getPortfolioItems(): Promise<PortfolioItem[]> {
    return db.select().from(portfolioItems).orderBy(asc(portfolioItems.sortOrder));
  }

  async getPortfolioItemsByCategory(category: string): Promise<PortfolioItem[]> {
    return db
      .select()
      .from(portfolioItems)
      .where(eq(portfolioItems.category, category))
      .orderBy(asc(portfolioItems.sortOrder));
  }

  async getPortfolioItem(id: number): Promise<PortfolioItem | undefined> {
    const [item] = await db.select().from(portfolioItems).where(eq(portfolioItems.id, id));
    return item;
  }

  async createPortfolioItem(item: InsertPortfolioItem): Promise<PortfolioItem> {
    const [created] = await db.insert(portfolioItems).values(item).returning();
    return created;
  }

  async updatePortfolioItem(id: number, data: Partial<InsertPortfolioItem>): Promise<PortfolioItem | undefined> {
    const [updated] = await db.update(portfolioItems).set(data).where(eq(portfolioItems.id, id)).returning();
    return updated;
  }

  async deletePortfolioItem(id: number): Promise<void> {
    await db.delete(portfolioItems).where(eq(portfolioItems.id, id));
  }

  async getProjects(): Promise<Project[]> {
    return db.select().from(projects);
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(project: InsertProject): Promise<Project> {
    const [created] = await db.insert(projects).values(project).returning();
    return created;
  }

  async getEvents(): Promise<Event[]> {
    return db.select().from(events).orderBy(asc(events.sortOrder));
  }

  async getActiveEvents(): Promise<Event[]> {
    return db.select().from(events).where(eq(events.isActive, true)).orderBy(asc(events.sortOrder));
  }

  async getEvent(id: number): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const [created] = await db.insert(events).values(event).returning();
    return created;
  }

  async updateEvent(id: number, data: Partial<InsertEvent>): Promise<Event | undefined> {
    const [updated] = await db.update(events).set(data).where(eq(events.id, id)).returning();
    return updated;
  }

  async deleteEvent(id: number): Promise<void> {
    await db.delete(eventTimeSlots).where(eq(eventTimeSlots.eventId, id));
    await db.delete(events).where(eq(events.id, id));
  }

  async getTimeSlots(eventId: number): Promise<EventTimeSlot[]> {
    return db
      .select()
      .from(eventTimeSlots)
      .where(eq(eventTimeSlots.eventId, eventId))
      .orderBy(asc(eventTimeSlots.date), asc(eventTimeSlots.startTime));
  }

  async getAvailableTimeSlots(eventId: number): Promise<EventTimeSlot[]> {
    return db
      .select()
      .from(eventTimeSlots)
      .where(
        and(
          eq(eventTimeSlots.eventId, eventId),
          eq(eventTimeSlots.isActive, true),
          sql`${eventTimeSlots.bookedCount} < ${eventTimeSlots.capacity}`
        )
      )
      .orderBy(asc(eventTimeSlots.date), asc(eventTimeSlots.startTime));
  }

  async getTimeSlot(id: number): Promise<EventTimeSlot | undefined> {
    const [slot] = await db.select().from(eventTimeSlots).where(eq(eventTimeSlots.id, id));
    return slot;
  }

  async createTimeSlot(slot: InsertTimeSlot): Promise<EventTimeSlot> {
    const [created] = await db.insert(eventTimeSlots).values(slot).returning();
    return created;
  }

  async updateTimeSlot(id: number, data: Partial<InsertTimeSlot>): Promise<EventTimeSlot | undefined> {
    const [updated] = await db.update(eventTimeSlots).set(data).where(eq(eventTimeSlots.id, id)).returning();
    return updated;
  }

  async deleteTimeSlot(id: number): Promise<void> {
    await db.delete(eventTimeSlots).where(eq(eventTimeSlots.id, id));
  }

  async incrementSlotBookedCount(slotId: number): Promise<void> {
    await db
      .update(eventTimeSlots)
      .set({ bookedCount: sql`${eventTimeSlots.bookedCount} + 1` })
      .where(eq(eventTimeSlots.id, slotId));
  }

  async getBookings(): Promise<Booking[]> {
    return db.select().from(bookings).orderBy(asc(bookings.createdAt));
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [created] = await db.insert(bookings).values(booking).returning();
    return created;
  }

  async updateBookingStatus(
    id: number,
    status: string,
    stripeSessionId?: string
  ): Promise<Booking | undefined> {
    const updateData: any = { status };
    if (stripeSessionId) updateData.stripeSessionId = stripeSessionId;
    const [updated] = await db
      .update(bookings)
      .set(updateData)
      .where(eq(bookings.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
