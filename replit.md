# Overview

This is a full-stack e-commerce application for selling digital game keys and gift cards, built with a modern tech stack. The application features a React frontend with TypeScript, an Express.js backend, and PostgreSQL database integration. It includes product browsing with advanced filtering, shopping cart functionality, and Stripe payment processing. The UI is built using shadcn/ui components with Tailwind CSS for styling.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite as the build tool
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state management and caching
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming support
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Session Management**: In-memory storage with session-based cart functionality
- **Payment Processing**: Stripe integration for secure payment handling
- **Build Tool**: esbuild for production bundling

## Database Design
- **Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Core Entities**:
  - Users (authentication and customer data)
  - Products (game keys, gift cards with metadata)
  - Orders (transaction records)
  - Order Items (line items for purchases)
  - Cart Items (temporary session-based storage)

## Authentication & Authorization
- **User Management**: Username/email based authentication
- **Session Handling**: Express sessions with PostgreSQL store
- **Customer Integration**: Stripe customer ID association for payment processing

## Key Features
- **Product Catalog**: Advanced filtering by platform, category, genre, and price range
- **Shopping Cart**: Session-based cart with persistent storage
- **Payment Processing**: Stripe Elements integration with webhook support
- **Search Functionality**: Real-time product search capabilities
- **Responsive Design**: Mobile-first approach with responsive components

# External Dependencies

## Core Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless database connection
- **drizzle-orm**: Type-safe ORM for database operations
- **stripe**: Payment processing integration
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight routing library
- **express**: Web framework for the backend API

## UI & Styling
- **@radix-ui/***: Comprehensive set of UI primitives for accessibility
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Icon library

## Development Tools
- **vite**: Frontend build tool and dev server
- **tsx**: TypeScript execution environment
- **esbuild**: Fast JavaScript bundler for production
- **typescript**: Type checking and compilation

## Payment Integration
- **@stripe/stripe-js**: Stripe JavaScript SDK
- **@stripe/react-stripe-js**: React components for Stripe Elements

## Database & Storage
- **connect-pg-simple**: PostgreSQL session store for Express
- **drizzle-kit**: Database migration and introspection tools