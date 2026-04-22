# DevLog

DevLog is a complete full-stack developer blogging platform inspired by Medium and Hashnode. It includes rich article publishing, JWT auth with refresh rotation, Cloudinary image uploads, social features, author discovery, notifications, bookmarks, and an admin moderation console.

## Stack

- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express.js
- Database: MongoDB + Mongoose
- Auth: JWT access tokens + refresh token rotation
- Editor: TipTap
- Uploads: Cloudinary
- State: Zustand
- API Client: Axios

## Folder Structure

```text
DevLog/
  README.md
  .gitignore
  client/
    .env.example
    index.html
    package.json
    postcss.config.js
    tailwind.config.js
    vite.config.js
    src/
      App.jsx
      index.css
      main.jsx
      api/
      components/
      hooks/
      pages/
      store/
  server/
    .env.example
    package.json
    server.js
    controllers/
    middleware/
    models/
    routes/
    utils/
```

## Features

- User signup, login, logout, and protected routes
- JWT access token + refresh token lifecycle
- Password hashing with bcrypt
- Create, edit, delete, publish, and draft articles
- TipTap rich text editor
- Cover image and avatar uploads with Cloudinary
- Multi-tag support and slug-based article URLs
- Latest feed, tag filtering, search, and trending articles
- Public author profiles with article listings
- Follow, like, bookmark, and comment flows
- Notifications for follows, likes, and comments
- Profile editing with avatar uploads
- Admin dashboard for banning users and deleting content

## Prerequisites

- Node.js 18+
- MongoDB running locally or a hosted MongoDB URI
- Cloudinary account

## Backend Setup

1. Open a terminal in `server`.
2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env`.
4. Fill in the environment variables:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/devlog
JWT_ACCESS_SECRET=replace-with-long-access-secret
JWT_REFRESH_SECRET=replace-with-long-refresh-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
ADMIN_EMAIL=admin@devlog.local
ADMIN_PASSWORD=Admin12345!
```

5. Start the API:

```bash
npm run dev
```

The server runs on `http://localhost:5000`.

## Frontend Setup

1. Open a second terminal in `client`.
2. Install dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env`.
4. Set the API base URL:

```env
VITE_API_URL=http://localhost:5000/api
```

5. Start the frontend:

```bash
npm run dev
```

The client runs on `http://localhost:5173`.

## Local Run Order

1. Start MongoDB.
2. Start the backend from `server`.
3. Start the frontend from `client`.
4. Visit `http://localhost:5173`.

## Default Admin

If `ADMIN_EMAIL` and `ADMIN_PASSWORD` are present in `server/.env`, the backend seeds an admin account on boot if it does not already exist.

## Main API Surface

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/articles`
- `GET /api/articles/trending`
- `GET /api/articles/:slug`
- `POST /api/articles`
- `PUT /api/articles/:id`
- `DELETE /api/articles/:id`
- `POST /api/comments`
- `PUT /api/comments/:id`
- `DELETE /api/comments/:id`
- `POST /api/social/follow/:userId`
- `POST /api/social/like/:articleId`
- `POST /api/social/bookmark/:articleId`
- `GET /api/profiles/me`
- `PUT /api/profiles/me`
- `GET /api/profiles/:username`
- `GET /api/notifications`
- `POST /api/notifications/read`
- `GET /api/admin`
- `PATCH /api/admin/users/:userId/ban`
- `DELETE /api/admin/articles/:articleId`
- `DELETE /api/admin/comments/:commentId`

## Notes

- The backend stores article content as HTML from TipTap.
- Refresh tokens are persisted in MongoDB and rotated when refreshed.
- Cloudinary uploads use in-memory multer handling and upload streams.
- Profile and article image uploads remain optional, so the app still works without images.

## Production Hardening Suggestions

- Add request validation with a schema library such as Zod or Joi.
- Move refresh token storage to hashed token values.
- Add rate limiting, CSRF protection, and structured logging.
- Add automated tests for auth, editor publishing, and social interactions.
