# Tribus — Frontend

React single-page application for the Tribus social network. This is a **rudimentary client** built primarily to exercise and demonstrate the [backend API](../backend/README.md) — it covers the core user flows but is not intended as a polished production UI.

> **Note:** All UI labels, form placeholders, button text, and user-facing messages are in **Spanish**.

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`. The backend must be running at `http://localhost:5000`.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## 🏗 Structure

```
frontend/src/
├── main.jsx                # React 19 entry point (BrowserRouter + Bootstrap)
├── AppLogin.jsx            # Public/private route split (/login, /register, /app/*)
├── App.jsx                 # Main layout with Sidebar + Header, all /app/* routes
├── App.css                 # Global styles
├── storageMonitor.js       # Debug utility — logs sessionStorage changes with stack traces
├── js/
│   ├── login.js            # Centralized API client (fetch wrapper)
│   └── useSocket.js        # Custom hook for Socket.IO connection
├── components/
│   ├── Header.jsx          # Top bar with search, notifications dropdown, user menu
│   ├── Sidebar.jsx         # Left navigation (Home, Feed, Communities, Friends, etc.)
│   ├── SearchBar.jsx       # Dropdown search for users and communities
│   ├── PublicacionCard.jsx # Post card — reactions, comments, delete
│   ├── PrivateRoute.jsx    # Route guard (checks sessionStorage, connects WebSocket)
│   ├── SettingsModal.jsx   # Edit profile, change password, report user
│   ├── UserProfileModal.jsx# User preview popup with friend/follow actions
│   └── FriendRecommendations.jsx # Suggested users widget
├── pages/
│   ├── Login.jsx           # Email/password login
│   ├── Register.jsx        # Registration form
│   ├── ResetPassword.jsx   # Multi-step password reset
│   ├── Home.jsx            # User feed with post creation + friend recommendations
│   ├── Feed.jsx            # Filtered feed (all / friends / following)
│   ├── Profile.jsx         # Current user's profile with their posts
│   ├── UserProfilePage.jsx # Other users' profiles with friend/follow buttons
│   ├── Amistades.jsx       # Friend requests + friend list with search
│   ├── Seguimientos.jsx    # Unified followers/following management
│   ├── Seguidores.jsx      # Followers view (wrapper)
│   ├── Seguidos.jsx        # Following view (wrapper)
│   ├── Comunidades.jsx     # Community hub with explore/create links
│   ├── ComunidadDetalle.jsx# Community detail — members, posts, join/leave
│   ├── SearchResults.jsx   # Global search results display
│   └── AdminPanel.jsx      # Admin moderation — users, posts, reports
└── Comunidades/
    ├── CrearComunidad.jsx            # Community creation form
    └── PantallaPrincipalComunidades.jsx # Community dashboard (my / created / all)
```

## 🗺 Routes

### Public Routes

| Path | Page | Description |
|------|------|-------------|
| `/login` | Login | Email + password authentication |
| `/register` | Register | New account creation |
| `/reset-password` | ResetPassword | Token-based password reset |

### Protected Routes (`/app/*`)

All routes below require an active session in `sessionStorage`.

| Path | Page | Description |
|------|------|-------------|
| `/app/` | Home | Personal feed with post creation |
| `/app/feed` | Feed | Filtered feed (all / friends / following) |
| `/app/perfil` | Profile | Current user's profile |
| `/app/usuario/:id` | UserProfilePage | View another user's profile |
| `/app/amistades` | Amistades | Friend requests and friend list |
| `/app/seguidores` | Seguidores | Followers list |
| `/app/seguidos` | Seguidos | Following list |
| `/app/comunidades` | Comunidades | Community hub |
| `/app/comunidades/:id` | ComunidadDetalle | Community detail page |
| `/app/comunidades-principal` | PantallaPrincipalComunidades | Community dashboard |
| `/app/comunidades/crear` | CrearComunidad | Create a new community |
| `/app/buscar` | SearchResults | Search results |
| `/app/admin` | AdminPanel | Admin moderation panel |

## 🔌 Real-Time Notifications

The `useSocket` hook connects to the backend Socket.IO server and registers the current user. The `Header` component listens for `nuevaNotificacion` events and updates the notification dropdown in real time.

## 🧰 Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19 | UI library |
| Vite | 7 | Build tool and dev server |
| React Router | 7 | Client-side routing |
| Bootstrap | 5 | CSS framework |
| axios | Latest | HTTP client |
| Socket.IO Client | 4 | Real-time WebSocket connection |
