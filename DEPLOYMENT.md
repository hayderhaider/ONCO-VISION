# Netlify Deployment Guide

## Monorepo Configuration

This workspace is set up as a monorepo with:
- `apps/web/` - React Router v7 web application
- `apps/mobile/` - Expo mobile application

## Build Configuration

The `netlify.toml` at the repository root configures Netlify to:

- **Base directory**: `apps/web` (where dependencies are installed and build runs)
- **Build command**: `npm run build` (runs `react-router build`)
- **Publish directory**: `dist` (relative to base directory)
- **Node version**: 20
- **Redirects**: SPA routing support (`/*` → `/index.html`)

## Environment Variables Required

Set these in your Netlify dashboard under Site settings > Environment variables:

### Database
- `DATABASE_URL` - Neon PostgreSQL connection string

### Create Platform Integration
- `NEXT_PUBLIC_CREATE_BASE_URL` - Create platform base URL
- `NEXT_PUBLIC_CREATE_API_BASE_URL` - Create API base URL
- `NEXT_PUBLIC_CREATE_HOST` - Create host domain
- `NEXT_PUBLIC_PROJECT_GROUP_ID` - Project group ID
- `NEXT_PUBLIC_CREATE_ENV` - Set to `PRODUCTION`

## Deployment Steps

1. Connect your GitHub repository to Netlify
2. Netlify will automatically detect the `netlify.toml` configuration
3. Set the required environment variables
4. Deploy!

## File Structure After Build

```
apps/web/dist/
├── index.html
├── assets/
│   ├── entry.client-*.js
│   ├── root-*.css
│   └── ...
└── _redirects (copied from public/)
```