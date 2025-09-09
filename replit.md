# Overview

This is a Full-Stack School ERP (Enterprise Resource Planning) Web Application designed to manage educational institutions. The application provides comprehensive management modules for students, teachers, guardians, courses, attendance, fees, and assessments with role-based access control for administrators, teachers, students, and guardians.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **Styling**: Tailwind CSS with custom CSS variables for theming and Shadcn/UI components for consistent design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing with protected routes based on user roles
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Component Library**: Radix UI primitives with custom styling via Shadcn/UI components

## Backend Architecture
- **Runtime**: Node.js with Express.js web framework
- **Authentication**: Passport.js with local strategy using session-based authentication with secure password hashing (scrypt)
- **API Design**: RESTful API with role-based access control middleware
- **Session Management**: Express sessions with PostgreSQL session store for persistence
- **Validation**: Zod schemas shared between client and server for consistent data validation

## Database Design
- **Database**: PostgreSQL with connection pooling via Neon serverless
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Schema**: Comprehensive relational schema with tables for users, students, teachers, guardians, courses, attendance, assessments, and fee payments
- **Relationships**: Proper foreign key relationships with junction tables for many-to-many relationships (e.g., student-guardian relationships)

## Authentication & Authorization
- **Authentication Method**: Session-based authentication with secure cookie storage
- **Password Security**: Scrypt hashing with salt for password storage
- **Role-Based Access**: Four user roles (admin, teacher, student, guardian) with granular permissions
- **Session Persistence**: PostgreSQL session store for maintaining user sessions across server restarts

## Code Organization
- **Monorepo Structure**: Shared schema and types between client and server in `/shared` directory
- **Client Structure**: React components organized by feature with reusable UI components
- **Server Structure**: Modular backend with separate files for authentication, database, routes, and storage
- **Type Safety**: Full TypeScript coverage with shared types and Zod validation schemas

## Build & Development
- **Development**: Vite dev server with hot module replacement and TSX execution for server
- **Production Build**: Vite build for client assets, esbuild for server bundling
- **Code Quality**: TypeScript strict mode with proper module resolution and path aliases

# External Dependencies

## Database & Infrastructure
- **@neondatabase/serverless**: PostgreSQL serverless database connectivity
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **drizzle-orm**: TypeScript-first ORM for database operations
- **drizzle-kit**: Database migration and schema management tools

## Authentication & Security
- **passport**: Authentication middleware for Node.js
- **passport-local**: Local username/password authentication strategy
- **express-session**: Session middleware for Express applications

## Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/react-***: Headless UI components for accessibility
- **@hookform/resolvers**: Form validation resolvers for React Hook Form
- **react-hook-form**: Performant forms with minimal re-renders
- **wouter**: Lightweight routing library for React
- **class-variance-authority**: Utility for managing CSS class variants
- **tailwindcss**: Utility-first CSS framework
- **zod**: TypeScript-first schema validation
- **date-fns**: Date utility library for formatting and manipulation

## Development Tools
- **vite**: Fast build tool and development server
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Development debugging tools
- **typescript**: Static type checking
- **tsx**: TypeScript execution engine for development
- **esbuild**: Fast JavaScript/TypeScript bundler for production