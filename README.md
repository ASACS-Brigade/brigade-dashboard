# Brigade Dashboard

Admin dashboard for managing the Boys & Girls Brigade Surulere website content, media, messages, registrations, settings, and dashboard users.

The dashboard is built with Next.js and connects to the `bgb-backend` API. Changes made here are intended to reflect on the public frontend once content is published and the frontend revalidates.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Lucide React icons
- Backend API: NestJS service running from `bgb-backend`
- Media upload storage: ImageKit through the backend upload endpoint

## Main Features

- Admin authentication with JWT access and refresh tokens
- Automatic token refresh for protected dashboard requests
- Role-based dashboard navigation and access
- Article management
- Event management
- Gallery category, album, and image management
- Contact message review
- Registration review
- Site settings management
- Admin user management
- Change password for allowed dashboard roles

## Role Permissions

### Super Admin

Super Admin has full dashboard access.

- View all dashboard pages
- Create, edit, publish, archive, and delete articles
- Create, edit, publish, archive, and delete events
- Create, edit, and delete gallery categories, albums, and images
- Review and update contact messages
- Review and update registrations
- Access settings
- Create, update, deactivate, and delete dashboard users
- Assign user roles
- Change own password

### Admin

Admin can manage content and operational queues, but cannot manage dashboard users or site settings.

- View overview, articles, events, gallery, messages, and registrations
- Create and edit content where allowed by backend permissions
- Update message and registration statuses
- Change own password
- Cannot access Admins page
- Cannot access Settings page
- Cannot delete dashboard users or assign roles

### Editor

Editor can manage content areas where allowed, but cannot access admin-only configuration.

- View overview, articles, events, gallery, messages, and registrations
- Create and edit content where allowed by backend permissions
- Change own password
- Cannot access Admins page
- Cannot access Settings page
- Cannot manage users

### Viewer

Viewer is read-only.

- Can view dashboard data
- Cannot create, edit, delete, upload, publish, archive, or change statuses
- Cannot access Admins page
- Cannot access Settings page

## Required Backend

Run the backend before using the dashboard.

Backend local URL:

```bash
http://localhost:4000/api/v1
```

Swagger documentation:

```bash
http://localhost:4000/docs
```

## Environment Variables

Create a `.env.local` file in this dashboard folder.

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

For production, replace this value with the deployed backend URL, for example:

```env
NEXT_PUBLIC_API_URL=https://your-render-backend-url.onrender.com/api/v1
```

Do not commit `.env.local`.

## Installation

Install dependencies:

```bash
pnpm install
```

## Run Locally

Start the dashboard on port `3001`:

```bash
pnpm run dev -- --hostname 127.0.0.1 --port 3001
```

Open:

```bash
http://127.0.0.1:3001
```

Login page:

```bash
http://127.0.0.1:3001/login
```

## Build

Create a production build:

```bash
pnpm run build
```

Start the production build:

```bash
pnpm run start
```

## Project Structure

```text
src/
  app/
    articles/
    events/
    gallery/
    login/
    messages/
    registrations/
    settings/
    users/
    globals.css
    layout.tsx
    page.tsx
  components/
    dashboard/
      articles-admin.tsx
      auth-guard.tsx
      confirm-dialog.tsx
      events-admin.tsx
      gallery-admin.tsx
      image-upload-field.tsx
      messages-admin.tsx
      permissions.tsx
      preview-modal.tsx
      registrations-admin.tsx
      settings-admin.tsx
      shell.tsx
      toast.tsx
      ui.tsx
      users-admin.tsx
  lib/
    api.ts
    types.ts
```

## Important Files

- `src/lib/api.ts`: API client, token storage, token refresh, image upload helper
- `src/lib/types.ts`: dashboard TypeScript types
- `src/components/dashboard/shell.tsx`: sidebar, mobile menu, role-based navigation, password modal
- `src/components/dashboard/permissions.tsx`: role permission helper
- `src/components/dashboard/auth-guard.tsx`: login protection and page-level role blocking
- `src/components/dashboard/confirm-dialog.tsx`: shared delete confirmation modal
- `src/components/dashboard/toast.tsx`: shared toast notifications

## API Connection

The dashboard uses `NEXT_PUBLIC_API_URL` as the backend base URL.

Example:

```ts
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

The dashboard expects backend endpoints such as:

- `POST /auth/login`
- `POST /auth/refresh`
- `GET /auth/me`
- `PATCH /users/me/password`
- `GET /articles/admin/all`
- `POST /articles`
- `PATCH /articles/:id`
- `DELETE /articles/:id`
- `GET /events/admin/all`
- `POST /events`
- `PATCH /events/:id`
- `DELETE /events/:id`
- `GET /gallery/categories`
- `POST /uploads/image`
- `GET /contact/messages`
- `GET /registrations`
- `GET /settings`
- `GET /users`

## Image Uploads

Image uploads are handled by the backend:

```bash
POST /api/v1/uploads/image
```

The dashboard sends the selected file to the backend, and the backend uploads it to ImageKit. The dashboard stores the returned ImageKit URL in article, event, gallery category, album, or image records.

## Content Publishing Notes

Articles and events normally appear on the public frontend only when their status is `PUBLISHED`.

Draft content remains visible in the dashboard admin pages but should not display publicly.

If the public frontend does not update immediately, refresh the page or wait for its revalidation window.

## Local Development Checklist

1. Start the backend:

```bash
cd C:\Users\Michelle\Documents\bgb-backend
pnpm run start:dev
```

2. Start the dashboard:

```bash
cd C:\Users\Michelle\Documents\brigade-dashboard
pnpm run dev -- --hostname 127.0.0.1 --port 3001
```

3. Start the public frontend if needed:

```bash
cd C:\Users\Michelle\Downloads\bgb-web
pnpm run dev
```

4. Visit:

```bash
http://127.0.0.1:3001/login
```

## Deployment Notes

Recommended production setup:

- Backend on Render
- Database on Neon
- Dashboard on Vercel
- Public frontend on Vercel
- Images on ImageKit

For Vercel dashboard deployment:

1. Set the dashboard root to this project folder.
2. Add environment variable:

```env
NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com/api/v1
```

3. Build command:

```bash
pnpm run build
```

4. Install command:

```bash
pnpm install
```

## Troubleshooting

### Login Works But Actions Fail

Check that the backend is running and that `NEXT_PUBLIC_API_URL` points to the correct backend.

Also confirm the logged-in user role has permission for the action.

### Admins or Settings Page Is Missing

Only `SUPER_ADMIN` can see or access those pages.

### Viewer Cannot Edit

That is expected. Viewer is read-only across the dashboard.

### Images Do Not Upload

Check the backend ImageKit environment variables and confirm the backend upload endpoint is working.

### Public Website Does Not Update

Confirm the content status is `PUBLISHED`, then refresh the public frontend page.

## Scripts

```bash
pnpm run dev
pnpm run build
pnpm run start
pnpm run lint
```

## Notes For Future Work

- Add deeper audit logs for admin actions.
- Add pagination/search filters to large tables.
- Add richer article body editing.
- Add dashboard analytics.
- Add account profile page if password and profile controls grow larger.
