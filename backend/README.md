# API Backend - Tribus

## 🚀 Cómo ejecutar el servidor

```bash
cd tribus/Tribus/backend
npm install
npm run dev
```

El servidor se ejecutará en `http://localhost:5000`

---

## 📋 Endpoints de la API

### 🔐 Autenticación (`/api/auth`)

#### Registro de usuario
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Juan Pérez",
  "email": "juan@example.com",
  "password": "123456"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "juan@example.com",
  "password": "123456"
}
```

---

### 👤 Usuarios (`/api/usuarios`)

#### Obtener todos los usuarios
```http
GET /api/usuarios
```

#### Obtener usuario por ID
```http
GET /api/usuarios/:id
```

#### Buscar usuario por email
```http
GET /api/usuarios/email/:email
```

#### Actualizar perfil
```http
PUT /api/usuarios/:id
Content-Type: application/json

{
  "name": "Juan Pérez Actualizado",
  "fotoPerfil": "https://example.com/foto.jpg"
}
```

#### Eliminar usuario
```http
DELETE /api/usuarios/:id
```

---

### 🏘️ Comunidades (`/api/comunidades`)

#### Obtener todas las comunidades
```http
GET /api/comunidades
```

#### Obtener comunidad por ID
```http
GET /api/comunidades/:id
```

#### Crear comunidad
```http
POST /api/comunidades
Content-Type: application/json

{
  "nombre": "Comunidad de Gaming",
  "descripcion": "Para amantes de los videojuegos"
}
```

#### Actualizar comunidad
```http
PUT /api/comunidades/:id
Content-Type: application/json

{
  "nombre": "Gaming Pro",
  "descripcion": "Descripción actualizada"
}
```

#### Eliminar comunidad
```http
DELETE /api/comunidades/:id
```

---

### 📝 Publicaciones (`/api/publicaciones`)

#### Obtener todas las publicaciones
```http
GET /api/publicaciones
```

#### Obtener publicaciones de una comunidad
```http
GET /api/publicaciones/comunidad/:idComunidad
```

#### Obtener publicación por ID
```http
GET /api/publicaciones/:id
```

#### Crear publicación
```http
POST /api/publicaciones
Content-Type: application/json

{
  "contenido": "Este es mi primer post!",
  "idAutor": "60d5ec49f1b2c72b8c8e4f1a",
  "idComunidad": "60d5ec49f1b2c72b8c8e4f1b"
}
```

#### Actualizar publicación
```http
PUT /api/publicaciones/:id
Content-Type: application/json

{
  "contenido": "Contenido actualizado",
  "eliminadoPor": "admin"
}
```

#### Eliminar publicación
```http
DELETE /api/publicaciones/:id
```

---

### 💬 Comentarios (`/api/comentarios`)

#### Obtener comentarios de una publicación
```http
GET /api/comentarios/publicacion/:idPublicacion
```

#### Obtener comentario por ID
```http
GET /api/comentarios/:id
```

#### Crear comentario
```http
POST /api/comentarios
Content-Type: application/json

{
  "texto": "Excelente publicación!",
  "idAutor": "60d5ec49f1b2c72b8c8e4f1a",
  "idPublicacion": "60d5ec49f1b2c72b8c8e4f1c",
  "idparent": null
}
```

#### Actualizar comentario
```http
PUT /api/comentarios/:id
Content-Type: application/json

{
  "texto": "Comentario actualizado"
}
```

#### Eliminar comentario
```http
DELETE /api/comentarios/:id
```

---

### 👍 Reacciones (`/api/reacciones`)

#### Obtener reacciones de una publicación
```http
GET /api/reacciones/publicacion/:idPublicacion
```

#### Obtener reacciones de un comentario
```http
GET /api/reacciones/comentario/:idComentario
```

#### Crear reacción (o actualizar si ya existe)
```http
POST /api/reacciones
Content-Type: application/json

{
  "tipoReaccion": "like",
  "idPublicacion": "60d5ec49f1b2c72b8c8e4f1c",
  "idUsuario": "60d5ec49f1b2c72b8c8e4f1a",
  "idComentario": null
}
```

**Tipos de reacción:** `like`, `love`, `haha`, `wow`, `sad`, `angry`

#### Eliminar reacción
```http
DELETE /api/reacciones/:id
```

---

### 👥 Miembros (`/api/miembros`)

#### Obtener miembros de una comunidad
```http
GET /api/miembros/comunidad/:idComunidad
```

#### Obtener comunidades de un usuario
```http
GET /api/miembros/usuario/:idUsuario
```

#### Agregar miembro a comunidad
```http
POST /api/miembros
Content-Type: application/json

{
  "idUsuario": "60d5ec49f1b2c72b8c8e4f1a",
  "idComunidad": "60d5ec49f1b2c72b8c8e4f1b",
  "rolComunidad": "miembro"
}
```

**Roles:** `miembro`, `moderador`, `admin`

#### Actualizar rol de miembro
```http
PUT /api/miembros/:id
Content-Type: application/json

{
  "rolComunidad": "moderador",
  "estado": 1
}
```

#### Eliminar miembro
```http
DELETE /api/miembros/:id
```

---

### 🤝 Amistades (`/api/amistades`)

#### Obtener amigos de un usuario
```http
GET /api/amistades/usuario/:idUsuario
```

#### Crear amistad
```http
POST /api/amistades
Content-Type: application/json

{
  "idUsuarioA": "60d5ec49f1b2c72b8c8e4f1a",
  "idUsuarioB": "60d5ec49f1b2c72b8c8e4f1b"
}
```

#### Actualizar estado de amistad
```http
PUT /api/amistades/:id
Content-Type: application/json

{
  "activo": false
}
```

#### Eliminar amistad
```http
DELETE /api/amistades/:id
```

---

### 📨 Solicitudes de Amistad (`/api/solicitudes`)

#### Obtener solicitudes recibidas
```http
GET /api/solicitudes/usuario/:idUsuario
```

#### Obtener solicitudes enviadas
```http
GET /api/solicitudes/enviadas/:idUsuario
```

#### Enviar solicitud de amistad
```http
POST /api/solicitudes
Content-Type: application/json

{
  "idSolicitante": "60d5ec49f1b2c72b8c8e4f1a",
  "idUsuarioDestino": "60d5ec49f1b2c72b8c8e4f1b"
}
```

#### Aceptar solicitud
```http
PUT /api/solicitudes/:id/aceptar
```

#### Rechazar solicitud
```http
PUT /api/solicitudes/:id/rechazar
```

#### Eliminar solicitud
```http
DELETE /api/solicitudes/:id
```

---

### 🔔 Notificaciones (`/api/notificaciones`)

#### Obtener notificaciones de un usuario
```http
GET /api/notificaciones/usuario/:idUsuario
```

#### Obtener notificaciones no leídas
```http
GET /api/notificaciones/usuario/:idUsuario/no-leidas
```

#### Crear notificación
```http
POST /api/notificaciones
Content-Type: application/json

{
  "texto": "Tienes un nuevo seguidor",
  "idUsuarioDestino": "60d5ec49f1b2c72b8c8e4f1a"
}
```

#### Marcar notificación como leída
```http
PUT /api/notificaciones/:id/marcar-leida
```

#### Marcar todas las notificaciones como leídas
```http
PUT /api/notificaciones/usuario/:idUsuario/marcar-todas-leidas
```

#### Eliminar notificación
```http
DELETE /api/notificaciones/:id
```

---

### 🚨 Reportes (`/api/reportes`)

#### Obtener todos los reportes
```http
GET /api/reportes
```

#### Obtener reportes de una publicación
```http
GET /api/reportes/publicacion/:idPublicacion
```

#### Crear reporte
```http
POST /api/reportes
Content-Type: application/json

{
  "idPublicacion": "60d5ec49f1b2c72b8c8e4f1c",
  "idUsuario": "60d5ec49f1b2c72b8c8e4f1a",
  "reporte": "Contenido inapropiado"
}
```

#### Eliminar reporte
```http
DELETE /api/reportes/:id
```

---

## 📦 Modelos de Datos

### User
```javascript
{
  name: String,
  email: String (único),
  password: String (hasheado),
  fotoPerfil: String,
  fechaRegistro: Date,
  rol: String (usuario|admin|moderador),
  estado: Number
}
```

### Comunidad
```javascript
{
  nombre: String,
  descripcion: String,
  fechaCreacion: Date
}
```

### Publicacion
```javascript
{
  contenido: String,
  fecha: Date,
  idAutor: ObjectId (ref: User),
  idComunidad: ObjectId (ref: Comunidad),
  eliminadoPor: String
}
```

### Comentario
```javascript
{
  texto: String,
  fecha: Date,
  idAutor: ObjectId (ref: User),
  idPublicacion: ObjectId (ref: Publicacion),
  eliminadoPor: String,
  idparent: ObjectId (ref: Comentario)
}
```

### Reaccion
```javascript
{
  tipoReaccion: String (like|love|haha|wow|sad|angry),
  idPublicacion: ObjectId (ref: Publicacion),
  idUsuario: String,
  idComentario: ObjectId (ref: Comentario)
}
```

### Miembro
```javascript
{
  idUsuario: ObjectId (ref: User),
  idComunidad: ObjectId (ref: Comunidad),
  fechaIngreso: Date,
  rolComunidad: String (miembro|moderador|admin),
  estado: Number
}
```

### Amistad
```javascript
{
  idUsuarioA: ObjectId (ref: User),
  idUsuarioB: ObjectId (ref: User),
  activo: Boolean
}
```

### SolicitudAmistad
```javascript
{
  idSolicitante: ObjectId (ref: User),
  idUsuarioDestino: ObjectId (ref: User),
  estado: String (pendiente|aceptada|rechazada),
  idNotificacion: ObjectId (ref: Notificacion)
}
```

### Notificacion
```javascript
{
  texto: String,
  fecha: Date,
  leida: Boolean,
  idUsuarioDestino: ObjectId (ref: User)
}
```

### Reporte
```javascript
{
  idPublicacion: ObjectId (ref: Publicacion),
  idUsuario: ObjectId (ref: User),
  reporte: String
}
```

---

## 🔧 Variables de Entorno

Crea un archivo `.env` en la carpeta backend:

```env
MONGO_URI=tu_connection_string_de_mongodb
PORT=5000
```

---

## ✅ Estado del Backend

- ✅ 9 Modelos creados
- ✅ 10 Rutas implementadas
- ✅ CRUD completo para todas las entidades
- ✅ Relaciones entre modelos (populate)
- ✅ Validaciones básicas
- ✅ Manejo de errores
