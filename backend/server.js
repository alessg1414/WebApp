require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Middlewares
app.use(cors());
app.use(bodyParser.json()); // parsea JSON

// Socket.IO - Gestión de notificaciones en tiempo real
const userSockets = new Map();

io.on('connection', (socket) => {
  console.log('🔌 Cliente conectado:', socket.id);

  socket.on('registerUser', (userId) => {
    userSockets.set(userId, socket.id);
    console.log(`✅ Usuario ${userId} registrado con socket ${socket.id}`);
  });

  socket.on('disconnect', () => {
    for (const [userId, socketId] of userSockets.entries()) {
      if (socketId === socket.id) {
        userSockets.delete(userId);
        console.log(`❌ Usuario ${userId} desconectado`);
        break;
      }
    }
  });
});

// Exportar io para usarlo en routes
app.set('io', io);
app.set('userSockets', userSockets);

// Rutas
const authRoutes = require('./routes/auth');
const usuariosRoutes = require('./routes/usuarios');
const comunidadesRoutes = require('./routes/comunidades');
const publicacionesRoutes = require('./routes/publicaciones');
const comentariosRoutes = require('./routes/comentarios');
const reaccionesRoutes = require('./routes/reacciones');
const miembrosRoutes = require('./routes/miembros');
const amistadesRoutes = require('./routes/amistades');
const solicitudesRoutes = require('./routes/solicitudes');
const seguimientosRoutes = require('./routes/seguimientos');
const notificacionesRoutes = require('./routes/notificaciones');
const reportesRoutes = require('./routes/reportes');

app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/comunidades', comunidadesRoutes);
app.use('/api/publicaciones', publicacionesRoutes);
app.use('/api/comentarios', comentariosRoutes);
app.use('/api/reacciones', reaccionesRoutes);
app.use('/api/miembros', miembrosRoutes);
app.use('/api/amistades', amistadesRoutes);
app.use('/api/solicitudes', solicitudesRoutes);
app.use('/api/seguimientos', seguimientosRoutes);
app.use('/api/notificaciones', notificacionesRoutes);
app.use('/api/reportes', reportesRoutes);

// Conexión a MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://SebasMongo:9HMd22GdR7ACt4s9@cluster0.banmf1o.mongodb.net/TribusDB';
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Conectado a MongoDB'))
  .catch((err) => console.error('❌ Error MongoDB:', err.message));

mongoose.connection.on('connected', () => {
  console.log('✅ Conectado a MongoDB');
  console.log('DB usada:', mongoose.connection.name);
  console.log('Host:', mongoose.connection.host);
});


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 API escuchando en http://localhost:${PORT}`));
