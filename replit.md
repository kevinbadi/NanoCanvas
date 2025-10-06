# Nano Banana - AI Image Editor

## Overview
A Next.js image editing application powered by Google's Gemini 2.5 Flash Image (Nano Banana) with user authentication and dashboard. Features a modern, Canva-inspired design with gradient backgrounds, glassmorphism effects, and polished UI elements.

## Features
- Modern landing page with hero section featuring gradient backgrounds and smooth animations
- User authentication (sign up/sign in) with sleek card-based design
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
- Next.js 15.5.4
- React 19
- TypeScript
- Tailwind CSS 4.1
- Google Gemini API (@google/generative-ai)
- bcryptjs for password hashing

## Project Structure
```
app/
  ├── page.tsx                    # Landing page with modern hero
  ├── layout.tsx                  # Root layout
  ├── globals.css                 # Global styles with modern typography
  ├── auth/
  │   ├── signin/page.tsx        # Sign in page with modern card design
  │   └── signup/page.tsx        # Sign up page with gradient accents
  ├── dashboard/
  │   ├── layout.tsx             # Dashboard layout with compact sidebar
  │   ├── editor/page.tsx        # Image editor with split-pane layout
  │   ├── gallery/page.tsx       # Edited images gallery
  │   └── account/page.tsx       # Account settings with modern UI
  └── api/
      ├── auth/
      │   ├── signin/route.ts    # Sign in API
      │   ├── signup/route.ts    # Sign up API
      │   └── signout/route.ts   # Sign out API
      └── edit-image/route.ts    # Image editing API (Gemini integration)

components/
  └── DashboardNav.tsx            # Compact icon-based navigation component

lib/
  ├── auth.ts                     # Authentication utilities
  └── session.ts                  # Session management
```

## Environment Variables
- `GEMINI_API_KEY`: Google Gemini API key for AI image editing
- `SESSION_SECRET`: Secret key for session management

## Current Limitations
1. **In-memory storage**: User data and sessions are stored in memory and will be lost on server restart. For production use, integrate with a database.
2. **No image persistence**: Edited images are not saved to a database or storage service.
3. **Session management**: Sessions are cookie-based with basic security (HTTP-only, same-site).

## Future Enhancements
- Add persistent storage with PostgreSQL database
- Implement image storage service for edited images
- Add multi-image fusion capabilities
- Implement character consistency features
- Add image export in multiple formats
- Create image editing history with undo/redo
- Responsive mobile optimization
- Dark mode support

## Development
Run the development server:
```bash
npm run dev
```

The application will be available at http://localhost:5000

## Recent Changes (Oct 6, 2025)
- Complete UI/UX redesign with modern Canva-inspired aesthetics
- Updated landing page with gradient hero section and polished call-to-action
- Modernized authentication pages with sleek card design
- Transformed dashboard sidebar to compact 80px icon-based navigation with tooltips
- Redesigned Image Editor with split-pane layout, drag-and-drop upload, and example prompts
- Enhanced Gallery and Account pages with modern empty states and gradient accents
- Updated global styles with purple/blue color palette and improved typography
- Fixed CSS compatibility issues with Tailwind CSS v4
- All components now feature glassmorphism effects, smooth transitions, and hover states

## Previous Changes
- Initial project setup with Next.js, TypeScript, and Tailwind CSS
- Implemented authentication system with sign up/sign in
- Integrated Google Gemini 2.5 Flash Image API for AI-powered editing
