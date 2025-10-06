# Nano Banana - AI Image Editor

## Overview
A Next.js image editing application powered by Google's Gemini 2.5 Flash Image (Nano Banana) with Replit Auth authentication and PostgreSQL database. Features a modern, Canva-inspired design with gradient backgrounds, glassmorphism effects, and polished UI elements.

## Features
- Modern landing page with hero section featuring gradient backgrounds and smooth animations
- **Replit Auth Integration**: OAuth authentication supporting Google, GitHub, X (Twitter), Apple, and email/password login
- PostgreSQL database with persistent user and session storage
- Dashboard with compact icon-based side navigation bar (80px width, Canva-style)
  - Image Editor: AI-powered image editing with natural language prompts, split-pane layout, drag-and-drop upload
  - Edited Images: Gallery of edited images with modern empty states
  - Account: User profile management with gradient accent cards

## Design Highlights
- **Color Palette**: Purple/blue gradient theme with indigo/violet accents
- **Typography**: Modern Inter-inspired system font stack with clear hierarchy
- **UI Elements**: Glassmorphism cards, rounded corners, smooth transitions, hover effects
- **Layout**: Compact 80px sidebar with tooltips, clean split-pane editor interface
- **Responsive**: Mobile-first design with breakpoint optimizations

## Tech Stack
- **Frontend**: Next.js 15.5.4, React 19, TypeScript, Tailwind CSS 4.1
- **Backend**: Express.js with session management
- **Authentication**: Replit Auth (OpenID Connect) with Passport.js
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **AI**: Google Gemini 2.5 Flash Image API (@google/genai) - Text-to-image and image editing with Nano Banana
- **Session Storage**: connect-pg-simple with PostgreSQL
- **File Storage**: Replit App Storage (Object Storage) for edited images

## Architecture
The application uses a hybrid Express + Next.js architecture:
- **Express Server** (port 5000): Handles authentication, API routes, and proxies to Next.js
- **Next.js Dev Server** (port 3000): Handles frontend rendering and React components
- **PostgreSQL Database**: Stores users and sessions with Drizzle ORM

## Project Structure
```
server/
  ├── index.ts                    # Express server with API routes and Next.js proxy
  ├── replitAuth.ts               # Replit Auth setup with OpenID Connect
  ├── storage.ts                  # User storage with PostgreSQL
  └── db.ts                       # Database connection (Drizzle + Neon)

shared/
  └── schema.ts                   # Database schema (users, sessions tables)

app/
  ├── page.tsx                    # Landing page with modern hero
  ├── layout.tsx                  # Root layout with QueryClientProvider
  ├── globals.css                 # Global styles with modern typography
  └── dashboard/
      ├── layout.tsx              # Dashboard layout with auth check
      ├── editor/page.tsx         # Image editor with split-pane layout
      ├── gallery/page.tsx        # Edited images gallery
      └── account/page.tsx        # Account settings with modern UI

components/
  └── DashboardNav.tsx            # Compact icon-based navigation component

hooks/
  └── useAuth.ts                  # React hook for authentication state

lib/
  └── queryClient.ts              # React Query client configuration
```

## API Routes
- **Authentication**:
  - `GET /api/login` - Initiates Replit Auth login flow
  - `GET /api/callback` - OAuth callback handler
  - `POST /api/logout` - Logs out user and destroys session
  - `GET /api/auth/user` - Returns current user (protected)

- **Image Editing**:
  - `POST /api/edit-image` - AI image editing endpoint (protected)
  - `POST /api/save-image` - Saves edited image to object storage (protected)
  - `GET /api/user-images` - Fetches user's saved images (protected)
  - `GET /objects/*` - Serves protected images with ACL verification (protected)

## Environment Variables
- `GEMINI_API_KEY`: Google Gemini API key for AI image editing
- `SESSION_SECRET`: Secret key for session management
- `DATABASE_URL`: PostgreSQL connection string (Neon database)
- `REPLIT_DOMAINS`: Replit deployment domain (auto-configured)

## Database Schema
### Users Table
- `id` (varchar, primary key, UUID): User ID from Replit Auth
- `email` (varchar, unique): User email
- `first_name` (varchar): User first name
- `last_name` (varchar): User last name
- `profile_image_url` (varchar, nullable): User profile picture
- `plan` (varchar, default "free"): Payment plan (free, pro, unlimited)
- `plan_expires_at` (timestamp, nullable): Plan expiration date
- `subscription_status` (varchar, default "inactive"): Subscription status
- `created_at` (timestamp): Account creation timestamp
- `updated_at` (timestamp): Last update timestamp

### Usage Table
- `id` (varchar, primary key, UUID): Usage record ID
- `user_id` (varchar, foreign key): References users.id (cascade delete)
- `image_count` (integer, default 0): Total images generated in current period
- `current_period_start` (timestamp): Start of current usage period
- `current_period_end` (timestamp, nullable): End of current usage period
- `created_at` (timestamp): Record creation timestamp
- `updated_at` (timestamp): Last update timestamp
- **Indexes**: user_id for fast lookups

### User Images Table
- `id` (varchar, primary key, UUID): Image record ID
- `user_id` (varchar, foreign key): References users.id (cascade delete)
- `object_path` (varchar): Path to image in Replit Object Storage
- `original_prompt` (text, nullable): AI prompt used to edit the image
- `thumbnail_path` (varchar, nullable): Path to thumbnail (optional)
- `created_at` (timestamp): Image creation timestamp
- **Indexes**: user_id, created_at for fast queries and sorting

### Sessions Table
- Managed by `connect-pg-simple` for Express session storage
- Automatically created and maintained by the session store

## Payment Tiers
- **Free Plan**: 10 image edits total (lifetime limit)
- **Pro Plan**: $9.99/month, 100 image edits per month
- **Unlimited Plan**: $19.99/month, unlimited image edits

## Development
Run the development server:
```bash
npm run dev
```

This command starts both:
1. Express server on port 5000 (public-facing)
2. Next.js dev server on port 3000 (internal)

The application will be available at http://localhost:5000

## Session Management
- Sessions are stored in PostgreSQL for persistence across server restarts
- Session cookies are:
  - HTTP-only (prevents XSS attacks)
  - Secure flag enabled in production (HTTPS only)
  - SameSite=lax (CSRF protection)
  - 30-day expiration with automatic refresh

## Production Deployment
The app is ready for Replit deployment:
1. PostgreSQL database is already configured
2. Replit Auth handles OAuth without additional setup
3. Session cookies automatically use secure flag in production
4. All environment variables are managed through Replit Secrets

## Recent Changes (Oct 6, 2025)
### Gemini 2.5 Flash Image API Integration
- **Updated to Latest Gemini Model**
  - Migrated from @google/generative-ai to @google/genai package
  - Updated model from gemini-2.0-flash-exp to gemini-2.5-flash-image (Nano Banana)
  - Implemented proper request structure with Content objects and role field
  - Enhanced image editing with text-to-image and image-to-image capabilities
  - API returns base64-encoded edited images for immediate display

### Object Storage & Image Saving Implementation
- **Replit App Storage Integration**
  - Integrated Replit App Storage (Google Cloud Storage) for persistent image storage
  - Created object storage service (server/objectStorage.ts) for file management
  - Implemented ACL framework (server/objectAcl.ts) for access control policies
  - Images stored with private visibility and owner-based access control
  
- **Image Saving & Gallery Features**
  - Added "Save Image?" button in editor when image is successfully edited
  - POST /api/save-image endpoint saves images to object storage with ACL metadata
  - Images stored in user_images table with object paths and original prompts
  - GET /api/user-images endpoint fetches user's saved images
  - GET /objects/* route serves protected images with authentication verification
  - Gallery page displays saved images using authenticated blob URLs
  - Download functionality uses authenticated fetch to prevent access control issues
  - Proper memory management with blob URL cleanup on unmount and refresh
  
- **Database Schema Expansion**
  - Created `usage` table to track API calls and payment plan limits per user
  - Created `user_images` table to store edited images with object storage references
  - Added payment plan fields to users table (plan, planExpiresAt, subscriptionStatus)
  - All new tables use cascade delete for data integrity
  
- **Payment Plan System**
  - Free Plan: 10 image edits total (lifetime limit)
  - Pro Plan: $9.99/month, 100 image edits per month
  - Unlimited Plan: $19.99/month, unlimited image edits
  - Usage tracking with period-based limits for monthly plans

### Replit Auth Integration
- **Migrated from custom authentication to Replit Auth**
  - Integrated Replit Auth blueprint with OpenID Connect
  - Supports Google, GitHub, X, Apple, and email/password login
  - Added Express backend server to handle authentication flows
  
- **Database Integration**
  - Set up PostgreSQL database with Drizzle ORM
  - Created users and sessions tables for persistent storage
  - Implemented connect-pg-simple for session storage
  
- **Architecture Update**
  - Hybrid Express (port 5000) + Next.js (port 3000) setup
  - Express handles auth routes and proxies to Next.js
  - Protected API routes with isAuthenticated middleware
  
- **Frontend Updates**
  - Created useAuth hook for client-side authentication state
  - Updated dashboard to redirect unauthenticated users
  - Removed old signup/signin pages and custom auth code
  
- **Security Improvements**
  - Environment-based session cookie security (HTTP in dev, HTTPS in prod)
  - Persistent sessions with PostgreSQL storage
  - Proper OAuth flow with token refresh handling

### Previous UI/UX Updates
- Complete UI/UX redesign with modern Canva-inspired aesthetics
- Updated landing page with gradient hero section and polished call-to-action
- Transformed dashboard sidebar to compact 80px icon-based navigation with tooltips
- Redesigned Image Editor with split-pane layout, drag-and-drop upload, and example prompts
- Enhanced Gallery and Account pages with modern empty states and gradient accents
- Updated global styles with purple/blue color palette and improved typography
- All components feature glassmorphism effects, smooth transitions, and hover states

## Previous Changes
- Initial project setup with Next.js, TypeScript, and Tailwind CSS
- Implemented custom authentication system (replaced with Replit Auth)
- Integrated Google Gemini API for AI-powered editing (migrated to 2.5 Flash Image)

## Future Enhancements
- Add image storage service for edited images (persistent gallery)
- Add multi-image fusion capabilities
- Implement character consistency features
- Add image export in multiple formats
- Create image editing history with undo/redo
- Enhanced responsive mobile optimization
- Dark mode support
- Real-time collaboration features
