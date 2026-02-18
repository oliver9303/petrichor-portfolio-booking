# Petrichor Studios - Portfolio & Booking Site

## Overview
A premium portfolio website for Petrichor Studios, a photo/video production brand. Features a multi-page design with ultra-premium visual-first homepage, portfolio gallery, projects showcase, event-based booking system with Stripe payment, and admin panel for managing events and time slots.

## Architecture
- **Frontend**: React + Vite + TypeScript, multi-page with wouter routing
- **Backend**: Express.js with PostgreSQL (Drizzle ORM)
- **Payments**: Stripe integration via stripe-replit-sync
- **Styling**: Tailwind CSS with dark premium aesthetic
- **Fonts**: DM Serif Display (headings), Montserrat (body)
- **Navigation**: Fullscreen hamburger menu overlay

## Pages
- `/` - Premium visual-first homepage (99% images, minimal text)
- `/portfolio` - Photo/video gallery with category filters
- `/projects` - Project showcase with detail dialogs
- `/booking` - Event listing with time slot selection and Stripe checkout
- `/admin` - Create/edit/delete events and manage time slots

## Key Files
- `client/src/App.tsx` - Router with all page routes
- `client/src/components/navigation.tsx` - Hamburger menu with fullscreen overlay
- `client/src/pages/home.tsx` - Premium visual homepage
- `client/src/pages/portfolio.tsx` - Portfolio gallery with filters
- `client/src/pages/projects.tsx` - Project cards with detail views
- `client/src/pages/booking.tsx` - Event/slot booking with Stripe checkout
- `client/src/pages/admin.tsx` - Admin panel for events and time slots
- `server/routes.ts` - All API endpoints
- `server/storage.ts` - Database CRUD operations
- `server/stripeClient.ts` - Stripe client setup
- `server/seed.ts` - Portfolio and project seed data
- `shared/schema.ts` - Database schema and types

## Database Schema
- `portfolio_items` - Gallery items (photos/videos) with categories
- `projects` - Detailed project records
- `events` - Bookable events with title, location, price, package name
- `event_time_slots` - Time slots per event with capacity tracking
- `bookings` - Booking records linked to events and slots
- `stripe.*` - Auto-managed by stripe-replit-sync

## API Routes
- `GET /api/portfolio` - List portfolio items
- `GET /api/projects` - List projects
- `GET /api/events` - List active events (public)
- `GET /api/events/:id/slots` - Available time slots for an event
- `POST /api/bookings` - Create booking with Stripe checkout
- `GET /api/admin/events` - List all events (admin)
- `POST /api/admin/events` - Create event
- `PUT /api/admin/events/:id` - Update event
- `DELETE /api/admin/events/:id` - Delete event
- `POST /api/admin/slots` - Create time slot
- `DELETE /api/admin/slots/:id` - Delete time slot

## User Preferences
- Brand: Petrichor Studios
- Fonts: DM Serif Display (primary/headings), Montserrat (secondary/body)
- Design: Dark premium aesthetic, image-dominated, minimal text
- Focus on Hyrox race coverage
- Navigation: Hamburger menu (not traditional nav bar)

## Recent Changes
- Feb 2026: Major redesign from single-page to multi-page
- Added events/time slots booking system with admin panel
- Premium visual-first homepage design
- Hamburger menu navigation
