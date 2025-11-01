# Waste2Worth - Food Donation Platform

## Overview

Waste2Worth is a food donation marketplace platform that connects food donors (restaurants, caterers, individuals) with recipients through an intelligent 3-tier routing system. The platform categorizes food based on freshness and safety:

- **Tier 1**: Fresh food suitable for human consumption (NGOs, shelters)
- **Tier 2**: Food suitable for animal feed (animal shelters, farms)
- **Tier 3**: Food for composting/biogas facilities

The system features automatic tier escalation based on time elapsed, OTP/QR verification for secure handovers, volunteer logistics coordination, and a community impact wall for celebrating contributions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript, using Vite as the build tool

**UI Component System**: 
- Radix UI primitives for accessible, unstyled components
- shadcn/ui design system (New York variant) with Tailwind CSS
- Custom tier-based color system for visual hierarchy (tier-1, tier-2, tier-3)
- Typography: Inter (UI/body) and Poppins (headings/metrics) from Google Fonts

**State Management**:
- TanStack Query (React Query) for server state and API data fetching
- Local component state with React hooks for UI state
- No global state management library (Redux/Zustand) - intentionally kept simple

**Routing**: 
- Wouter for lightweight client-side routing
- Single main dashboard route with tab-based navigation

**Key Design Patterns**:
- Role-based UI rendering (donor, NGO, volunteer, admin roles)
- Unified food hub dashboard showing all donations with role-aware actions
- Component composition with reusable UI primitives
- Data-driven urgency indicators based on time remaining

### Backend Architecture

**Runtime**: Node.js with Express.js

**API Design**:
- RESTful JSON API endpoints under `/api/*`
- Session-based authentication (no JWT implementation visible)
- Request logging middleware for API calls

**Key Routes**:
- Auth: `/api/auth/register`, `/api/auth/login`
- Donations: `/api/donations` (CRUD operations)
- Volunteer tasks: `/api/volunteer-tasks`
- Impact posts: `/api/impact-posts` (community feed)
- Analytics: `/api/analytics` (dashboard metrics)

**Business Logic**:
- Automatic tier calculation based on time cooked and storage method
- Tier escalation system running on interval (checks every minute)
- OTP generation for secure pickup verification (6-character alphanumeric format: ABC-123)
- Configurable escalation timeouts (demo: 5/10/20 minutes, production: 2/4/8 hours)

### Database Layer

**ORM**: Drizzle ORM with PostgreSQL dialect

**Database Provider**: Neon serverless PostgreSQL (via `@neondatabase/serverless`)

**Schema Design**:
- `users`: Multi-role support (donor, NGO, volunteer, admin), organization details, vehicle info
- `donations`: Core entity with tier, status lifecycle, geocoding fields, expiration tracking
- `volunteer_tasks`: Pickup/delivery assignments with status tracking
- `otp_records`: Verification codes for secure handovers
- `impact_posts`: Community engagement and social proof

**Status Enums**:
- Donation status: available → claimed → in-transit → delivered/cancelled
- Task status: available → accepted → picked-up → delivered
- Tier enum: 1, 2, 3
- Storage method: refrigerated, room temperature

**Migration Strategy**: Drizzle Kit for schema migrations with `db:push` command

### External Dependencies

**UI Component Libraries**:
- Radix UI suite (18+ primitive components for accessibility)
- Embla Carousel for image galleries
- Lucide React for iconography
- cmdk for command palette/search
- React Hook Form with Zod for form validation

**Data Fetching & Caching**:
- TanStack Query v5 for server state management
- Custom query client with credential-based fetching

**Styling**:
- Tailwind CSS v3 with custom design tokens
- PostCSS with Autoprefixer
- Class Variance Authority (CVA) for variant management
- CSS variables for theme customization (light/dark mode support)

**Development Tools**:
- Replit-specific plugins (cartographer, dev banner, runtime error overlay)
- TypeScript for type safety
- ESBuild for server bundling
- TSX for development server execution

**Session Management**:
- `connect-pg-simple` for PostgreSQL-backed session store
- Express session middleware (implementation not shown but imported)

**Utilities**:
- date-fns for date manipulation
- nanoid for ID generation
- clsx + tailwind-merge for className composition

**Database Connection**:
- Connection pooling via Neon serverless driver
- Environment variable `DATABASE_URL` required for database connectivity