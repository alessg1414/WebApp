# 🏛 Tribus — Social Network Platform

A full-stack social network with communities, friendships, followers, real-time notifications, and content moderation. Built with the MERN stack (MongoDB, Express, React, Vite). The project is **API-first** — the frontend is a rudimentary client meant primarily for exercising and demonstrating backend endpoints.

> **Note:** The entire application — UI labels, API messages, validation errors, and user-facing text — is written in **Spanish**.

## 📦 Installation

### Prerequisites

- Node.js 18+
- MongoDB Atlas cluster (or a local MongoDB instance)
- npm

### Backend

```bash
cd backend
npm install
```

Create a `backend/.env` file:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

### Frontend

```bash
cd frontend
npm install
```

## 🛠 Usage

### 1. Seed the Database (optional)

Populate MongoDB with sample users and data:

```bash
cd backend
npm run seed
```

### 2. Start the Backend Server

```bash
cd backend
npm run dev
```

The Express server starts at `http://localhost:5000` with Socket.IO for real-time notifications.

### 3. Start the Frontend

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

## ✨ Features

- **Authentication** — Registration, login with brute-force protection (5 attempts, 15-min lockout), and token-based password reset
- **Session management** — 30-minute inactivity timeout enforced via middleware
- **Posts & Feed** — Create posts, filter by all / friends / following, community-scoped feeds
- **Comments & Reactions** — Threaded comments and 6-type reactions (like, love, haha, wow, sad, angry)
- **Friendships** — Send, accept, and reject friend requests; bidirectional friend lists
- **Followers** — Unidirectional follow/unfollow system
- **Communities** — Create and join communities with roles, granular permissions, categories, tags, and visibility settings
- **Real-time notifications** — Socket.IO pushes for likes, comments, friend requests, and follows
- **Search** — Global search across users and communities
- **Moderation** — Post and user reports with admin review workflow; role-based access (user / admin / moderator)
- **Privacy** — Configurable privacy settings, user blocking, and account deactivation

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Database | MongoDB Atlas + Mongoose ODM |
| Backend | Express 5, Socket.IO, bcrypt, multer |
| Frontend | React 19 + Vite 7, React Router 7, Bootstrap 5, axios |
| Real-time | Socket.IO (server + client) |

## 📡 API Overview

All endpoints are prefixed with `/api`. See the [backend README](backend/README.md) for full endpoint documentation.

| Resource | Base Path | Key Operations |
|----------|-----------|---------------|
| Auth | `/api/auth` | Register, login, forgot/reset password |
| Users | `/api/usuarios` | Profile CRUD, password change, privacy, block, deactivate |
| Posts | `/api/publicaciones` | CRUD, feed, search, by user/community |
| Comments | `/api/comentarios` | Create, list by post, delete |
| Reactions | `/api/reacciones` | Like/unlike with real-time notifications |
| Friendships | `/api/amistades` | List friends by user |
| Friend Requests | `/api/solicitudes` | Send, accept, reject requests |
| Follows | `/api/seguimientos` | Follow/unfollow, list followers/following |
| Communities | `/api/comunidades` | CRUD, search by name/category/tags |
| Members | `/api/miembros` | Join/leave, roles, permissions |
| Notifications | `/api/notificaciones` | Fetch (30 latest), delete |
| Reports | `/api/reportes` | Report posts/users, admin review |

## 📁 Project Structure

```
WebApp/
├── backend/
│   ├── server.js            # Express + Socket.IO entry point
│   ├── middleware/           # Session check middleware
│   ├── models/              # 12 Mongoose schemas
│   ├── routes/              # 12 REST API route files
│   ├── seed.js              # Database seeding script
│   └── seed-data.json       # Sample data for seeding
└── frontend/
    ├── src/
    │   ├── App.jsx          # Main layout + route definitions
    │   ├── AppLogin.jsx     # Public/private route split
    │   ├── components/      # 8 reusable UI components
    │   ├── pages/           # 15 page components
    │   ├── Comunidades/     # Community-specific views
    │   └── js/              # API client + Socket.IO hook
    └── public/              # Logos and static assets
```

## 📄 License

MIT License
