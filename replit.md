# Overview

This is a full-stack web application for CollageTune, A Trends Collective Company, a service that creates personalized songs and video montages from customer photos. Users can upload up to 25 photos along with optional themes and messages, then proceed through a Stripe-powered checkout process. The application tracks order status through various stages from initial creation to final delivery.

**Brand Mission:** "Turn Moments into Melodies" - We transform your precious photo memories into custom songs with beautiful video montages.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Client-side routing with Wouter for lightweight navigation
- **State Management**: TanStack Query for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **Forms**: React Hook Form with Zod validation for type-safe form handling

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **API Design**: RESTful API endpoints for order management
- **Request Handling**: Express middleware for JSON parsing, logging, and error handling
- **Development Setup**: Vite middleware integration for hot reloading in development

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL connection
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Development Storage**: In-memory storage implementation for rapid development
- **Data Models**: Orders table with fields for customer info, photos, status tracking, and payment integration

## Authentication and Authorization
- **Session Management**: PostgreSQL session storage using connect-pg-simple
- **No Built-in Auth**: Currently relies on email-based order lookup rather than user accounts
- **Security**: Environment variable protection for sensitive API keys

## External Service Integrations
- **Payment Processing**: Stripe integration for payment intents and checkout flows
- **File Handling**: Client-side file upload with drag-and-drop support using react-dropzone
- **Photo Storage**: Base64 encoding for development (production would use cloud storage)
- **Email Integration**: Email-based order tracking and customer communication

The architecture follows a monorepo structure with shared TypeScript types between client and server, ensuring type safety across the full stack. The application uses a staged order processing workflow with status tracking from initial upload through payment confirmation to final delivery.