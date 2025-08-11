# Overview

HalalHelp is an agentic web application designed to serve the Muslim investor community by providing Shariah-compliant equity screening, halal SIP suggestions, watchlists, portfolio tools, and investment guidance. The platform combines modern web development practices with AI-powered insights to help users make informed halal investment decisions.

The application features a comprehensive stock screening system that evaluates companies against Islamic finance principles, an interactive SIP calculator for systematic investment planning, personalized watchlists, and a conversational AI assistant for investment guidance. The core value proposition centers around ensuring all investment recommendations comply with Shariah law while providing sophisticated financial analysis tools.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built as a single-page React application using Vite for development and building. The architecture follows a component-based design with TypeScript for type safety. Key architectural decisions include:

- **UI Framework**: React with TypeScript for robust component development
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, accessible UI components
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Build Tool**: Vite for fast development and optimized production builds

The frontend structure separates concerns into pages, components, hooks, and utilities, with a shared schema for type consistency between frontend and backend.

## Backend Architecture

The backend follows a Node.js/Express pattern with TypeScript, emphasizing modularity and separation of concerns:

- **Runtime**: Node.js with TypeScript for type-safe server-side development
- **Web Framework**: Express.js for handling HTTP requests and middleware
- **Database ORM**: Drizzle ORM for type-safe database operations with PostgreSQL
- **Authentication**: Replit-based OAuth with session management using PostgreSQL session store
- **Service Layer**: Dedicated services for stock data, compliance checking, SIP calculations, and web scraping

The backend is structured with clear separation between routes, services, database operations, and business logic.

## Database Design

PostgreSQL is used as the primary database with Drizzle ORM providing type-safe queries and migrations:

- **Core Tables**: Users, companies, quotes, watchlists, funds, SIP calculations
- **Audit Trail**: Halal audit logs for compliance tracking
- **Session Management**: PostgreSQL-based session storage for authentication
- **Search**: Planned vector document storage for semantic search capabilities

The schema enforces data integrity with proper relationships, enums for standardized values, and timestamps for audit trails.

## Authentication & Authorization

Authentication uses Replit's OAuth system with session-based authorization:

- **OAuth Provider**: Replit OpenID Connect for user authentication
- **Session Management**: PostgreSQL-backed sessions with configurable TTL
- **Authorization**: Middleware-based route protection with user context
- **User Profiles**: Comprehensive user data storage with profile information

This approach provides secure, scalable authentication while leveraging Replit's integrated identity system.

## Data Processing & Compliance Engine

The application includes sophisticated data processing for halal compliance:

- **Web Scraping**: Automated scraping of halal stock data from halalstock.in
- **Compliance Rules**: Configurable business logic for Islamic finance principles
- **Stock Analysis**: Real-time evaluation of companies against Shariah criteria
- **Data Validation**: Multi-stage validation and normalization of scraped data

The compliance engine is designed to be extensible, allowing for additional Islamic finance rules and criteria.

# External Dependencies

## Database Services
- **PostgreSQL**: Primary database using Neon serverless PostgreSQL for scalability
- **Drizzle ORM**: Type-safe database operations and schema management

## Authentication Services
- **Replit OAuth**: OpenID Connect authentication provider
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## UI Libraries
- **Radix UI**: Accessible, unstyled UI primitives for complex components
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **shadcn/ui**: Pre-built component library built on Radix UI and Tailwind
- **Lucide React**: Icon library for consistent iconography

## Development Tools
- **Vite**: Development server and build tool with React support
- **TypeScript**: Type checking and development tooling
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form validation and management
- **Zod**: Runtime type validation and schema validation

## Data Sources
- **halalstock.in**: Primary source for Shariah-compliant stock listings
- **Cheerio**: HTML parsing for web scraping operations

## Planned Integrations
- **LLM Providers**: Groq or Anthropic Claude for AI-powered investment insights
- **Vector Database**: Pinecone, Weaviate, or pgvector for semantic search
- **Financial Data APIs**: Real-time stock price and financial data providers
- **Monitoring**: Sentry for error tracking and Prometheus for metrics

The architecture is designed to be modular and extensible, allowing for easy integration of additional data sources, compliance rules, and AI capabilities as the platform evolves.