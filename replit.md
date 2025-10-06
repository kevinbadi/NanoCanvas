# Nano Banana - AI Image Editor

## Overview
A Next.js image editing application powered by Google's Gemini 2.5 Flash Image (Nano Banana) with user authentication and dashboard.

## Features
- Landing page with hero section
- User authentication (sign up/sign in)
- Dashboard with side navigation bar
  - Image Editor: AI-powered image editing with natural language prompts
  - Edited Images: Gallery of edited images
  - Account: User profile management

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
  ├── page.tsx                    # Landing page
  ├── layout.tsx                  # Root layout
  ├── globals.css                 # Global styles
  ├── auth/
  │   ├── signin/page.tsx        # Sign in page
  │   └── signup/page.tsx        # Sign up page
  ├── dashboard/
  │   ├── layout.tsx             # Dashboard layout with side navigation
  │   ├── editor/page.tsx        # Image editor
  │   ├── gallery/page.tsx       # Edited images gallery
  │   └── account/page.tsx       # Account settings
  └── api/
      ├── auth/
      │   ├── signin/route.ts    # Sign in API
      │   ├── signup/route.ts    # Sign up API
      │   └── signout/route.ts   # Sign out API
      └── edit-image/route.ts    # Image editing API (Gemini integration)

components/
  └── DashboardNav.tsx            # Dashboard navigation component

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

## Development
Run the development server:
```bash
npm run dev
```

The application will be available at http://localhost:5000

## Recent Changes (Oct 6, 2025)
- Initial project setup with Next.js, TypeScript, and Tailwind CSS
- Implemented authentication system with sign up/sign in
- Built landing page with hero section
- Created dashboard with side navigation bar
- Integrated Google Gemini 2.5 Flash Image API for AI-powered editing
- Added Image Editor, Gallery, and Account pages
