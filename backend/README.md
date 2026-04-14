# Tribus — Backend API

REST API server for the Tribus social network, built with Express 5, Mongoose, and Socket.IO for real-time features.

> **Note:** All API responses, validation messages, and error strings are in **Spanish**.

## 🚀 Getting Started

```bash
npm install
npm run dev        # starts with nodemon
```

The server runs at `http://localhost:5000` by default.

### Environment Variables

Create a `.env` file in this directory:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

### Database Seeding

Populate the database with sample users and data:

```bash
npm run seed
```

This clears all collections and inserts the mock data from `seed-data.json`.

## 🏗 Architecture

```
backend/
├── server.js              # App entry point — Express, Socket.IO, route mounting, MongoDB connection
├── middleware/
│   └── checkSession.js    # 30-min inactivity session timeout (reads x-user-id header)
├── models/                # Mongoose schemas (12 models)
│   ├── user.js            # Users with bcrypt hashing, roles, login lockout, privacy settings
│   ├── publicacion.js     # Posts with privacy levels and community linking
│   ├── comentario.js      # Threaded comments (parent reference)
│   ├── reaccion.js        # 6-type reactions (like, love, haha, wow, sad, angry)
│   ├── comunidad.js       # Communities with categories, tags, visibility, rules
│   ├── miembro.js         # Community membership with roles and granular permissions
│   ├── amistad.js         # Confirmed bidirectional friendships
│   ├── solicitudAmistad.js# Friend requests (pendiente/aceptada/rechazada)
│   ├── seguimiento.js     # Unidirectional follow relationships
│   ├── notificacion.js    # Real-time notifications with types and metadata
│   ├── reporte.js         # Post moderation reports
│   └── reporteUsuario.js  # User reputation reports
└── routes/                # Express route handlers (12 files)
    ├── auth.js            # Registration, login, password reset
    ├── usuarios.js        # User profiles, privacy, blocking, deactivation
    ├── publicaciones.js   # Post CRUD, feed, search
    ├── comentarios.js     # Comment CRUD with notifications
    ├── reacciones.js      # Like/unlike with notifications
    ├── comunidades.js     # Community CRUD, search
    ├── miembros.js        # Membership management, roles, permissions
    ├── amistades.js       # Friend list queries
    ├── solicitudes.js     # Friend request workflow
    ├── seguimientos.js    # Follow/unfollow, follower/following lists
    ├── notificaciones.js  # Fetch and delete notifications
    └── reportes.js        # Post and user report management
```

## 📡 API Endpoints

### Authentication — `/api/auth`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/register` | Create a new user account |
| `POST` | `/login` | Authenticate (5-attempt lockout, 15-min block) |
| `POST` | `/forgot-password` | Request a password reset token |
| `POST` | `/reset-password` | Reset password with a valid token |
| `GET` | `/users` | List all users (excludes passwords) |
| `DELETE` | `/users/:id` | Delete a user by ID |

### Users — `/api/usuarios`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | List all users |
| `GET` | `/:id` | Get user by ID |
| `GET` | `/email/:email` | Find user by email |
| `PUT` | `/:id` | Update user profile |
| `PUT` | `/:id/password` | Change password (requires current password) |
| `PUT` | `/:id/privacy` | Update privacy settings |
| `PATCH` | `/:id/deactivate` | Soft-deactivate account |
| `POST` | `/:id/block` | Block another user |
| `DELETE` | `/:id` | Delete user |
| `GET` | `/recommendations/:id` | Get friend recommendations |

### Posts — `/api/publicaciones`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Get all posts |
| `GET` | `/usuario/:idUsuario` | Get posts by user |
| `GET` | `/feed/:userId` | Get personalized feed |
| `GET` | `/comunidad/:idComunidad` | Get posts by community |
| `GET` | `/search?q=text` | Search posts by content |
| `GET` | `/:id` | Get single post |
| `POST` | `/` | Create a post |
| `PUT` | `/:id` | Update a post |
| `DELETE` | `/:id` | Delete a post |

### Comments — `/api/comentarios`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/publicacion/:idPublicacion` | Get comments for a post |
| `POST` | `/` | Create a comment (triggers notification) |
| `DELETE` | `/:id` | Delete a comment |

### Reactions — `/api/reacciones`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/publicacion/:idPublicacion` | Get reactions for a post |
| `POST` | `/` | Add a reaction (triggers notification) |
| `DELETE` | `/:id` | Remove a reaction |

### Communities — `/api/comunidades`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | List all communities |
| `GET` | `/search/:query` | Search by name, category, or tags |
| `GET` | `/:id` | Get community by ID |
| `POST` | `/` | Create a community |
| `PUT` | `/:id` | Update a community |
| `DELETE` | `/:id` | Delete a community |

### Members — `/api/miembros`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | List all memberships |
| `GET` | `/comunidad/:idComunidad` | Get members of a community |
| `GET` | `/usuario/:idUsuario` | Get communities a user belongs to |
| `POST` | `/` | Join a community |
| `PUT` | `/:id` | Update membership (role, permissions) |
| `DELETE` | `/:id` | Leave / remove from community |

### Friendships — `/api/amistades`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | List all friendships |
| `GET` | `/usuario/:idUsuario` | Get friends of a user |

### Friend Requests — `/api/solicitudes`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | List all requests |
| `GET` | `/usuario/:idUsuario` | Get pending requests for a user |
| `GET` | `/recibidas/:idUsuario` | Get received requests |
| `POST` | `/` | Send a friend request |
| `PUT` | `/:id/aceptar` | Accept a request (creates friendship) |
| `PUT` | `/:id/rechazar` | Reject a request |

### Follows — `/api/seguimientos`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/seguidores/:idUsuario` | Get followers of a user |
| `GET` | `/siguiendo/:idUsuario` | Get users a user follows |
| `POST` | `/` | Follow a user |
| `DELETE` | `/:idSeguidor/:idSeguido` | Unfollow a user |

### Notifications — `/api/notificaciones`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/:idUsuario` | Get latest 30 notifications for a user |
| `DELETE` | `/:id` | Delete a notification |

### Reports — `/api/reportes`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | List all post reports |
| `GET` | `/publicacion/:idPublicacion` | Get reports for a post |
| `POST` | `/` | Report a post |
| `POST` | `/usuario` | Report a user |
| `GET` | `/usuarios` | List all user reports |
| `PUT` | `/:id/review` | Update report status (admin) |
| `PUT` | `/usuarios/:id/review` | Update user report status (admin) |

## 🔌 Real-Time Events (Socket.IO)

The server manages a `userSockets` map that tracks connected users. When a notification is created (likes, comments, friend requests, follows), the corresponding route emits a `nuevaNotificacion` event to the target user's socket.

**Client-side flow:**

1. Connect to `http://localhost:5000`
2. Emit `registerUser` with the user's `_id`
3. Listen for `nuevaNotificacion` events

## 🔒 Security

- **Password hashing** — bcrypt with salt rounds on the User model's pre-save hook
- **Login lockout** — Account locks for 15 minutes after 5 failed attempts
- **Session timeout** — `checkSession` middleware expires sessions after 30 minutes of inactivity
- **Password reset** — Cryptographically random tokens with SHA-256 hashing and 1-hour expiry
