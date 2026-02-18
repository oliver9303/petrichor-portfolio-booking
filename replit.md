# Petrichor Studios - Portfolio & Booking Site

## Overview
A professional portfolio website for Petrichor Studios, a photo/video production brand. Features a single-page scrolling design with hero section, portfolio gallery, projects showcase, and booking system with Stripe payment integration.

## Architecture
- **Frontend**: React + Vite + TypeScript, single-page with scroll sections
- **Backend**: Express.js with PostgreSQL (Drizzle ORM)
- **Payments**: Stripe integration via stripe-replit-sync
- **Styling**: Tailwind CSS with warm earthy color palette
- **Fonts**: DM Serif Display (headings), Montserrat (body)

## Key Files
- `client/src/pages/home.tsx` - Main page assembling all sections
- `client/src/components/navigation.tsx` - Sticky transparent-to-solid nav
- `client/src/components/hero-section.tsx` - Full-screen hero with brand name
- `client/src/components/portfolio-section.tsx` - Photo/video gallery with filters
- `client/src/components/projects-section.tsx` - Project showcase cards
- `client/src/components/booking-section.tsx` - Package cards + booking form + Stripe checkout
- `client/src/components/footer.tsx` - Footer with links and social
- `server/routes.ts` - API endpoints (/api/portfolio, /api/projects, /api/bookings)
- `server/storage.ts` - Database CRUD operations
- `server/stripeClient.ts` - Stripe client setup via Replit connector
- `server/seed.ts` - Database seeding for portfolio items and projects
- `scripts/seed-stripe-products.ts` - Creates 3 Stripe products (Essential $299, Professional $599, Premium $999)

## Database Schema
- `portfolio_items` - Gallery items (photos/videos) with categories
- `projects` - Detailed project records
- `bookings` - Booking form submissions with Stripe session references
- `stripe.*` - Auto-managed by stripe-replit-sync

## Stripe Integration
- Products created via seed script, synced via stripe-replit-sync
- Booking form creates checkout session for selected package
- Webhook route registered before express.json() middleware
- Uses Replit Stripe connector for credentials

## User Preferences
- Brand: Petrichor Studios
- Fonts: DM Serif Display (primary/headings), Montserrat (secondary/body)
- Color palette: Warm earthy tones (amber/bronze primary)
- Focus on Hyrox race coverage

## Recent Changes
- Initial build: Feb 2026
