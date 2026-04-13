const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Importar modelos
const User = require('./models/user');
const Comunidad = require('./models/comunidad');
const Miembro = require('./models/miembro');
const Publicacion = require('./models/publicacion');
const Comentario = require('./models/comentario');
const Reaccion = require('./models/reaccion');
const Amistad = require('./models/amistad');
const Notificacion = require('./models/notificacion');
const SolicitudAmistad = require('./models/solicitudAmistad');
const Seguimiento = require('./models/seguimiento');
const Reporte = require('./models/reporte');

// Conectar a MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tribus';

async function seedDatabase() {
  try {
    console.log('🔌 Conectando a MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Conexión exitosa a MongoDB');

    // Limpiar la base de datos
    console.log('🗑️  Limpiando base de datos...');
    await User.deleteMany({});
    await Comunidad.deleteMany({});
    await Miembro.deleteMany({});
    await Publicacion.deleteMany({});
    await Comentario.deleteMany({});
    await Reaccion.deleteMany({});
    await Amistad.deleteMany({});
    await Notificacion.deleteMany({});
    await SolicitudAmistad.deleteMany({});
    await Seguimiento.deleteMany({});
    await Reporte.deleteMany({});
    console.log('✅ Base de datos limpiada');

    // Leer el archivo seed-data.json
    console.log('📖 Leyendo seed-data.json...');
    const seedDataPath = path.join(__dirname, 'seed-data.json');
    const seedDataRaw = fs.readFileSync(seedDataPath, 'utf-8');
    const seedData = JSON.parse(seedDataRaw);

    // Función helper para convertir ObjectId strings a ObjectId reales
    const parseDocument = (doc) => {
      const parsed = {};
      for (const [key, value] of Object.entries(doc)) {
        if (value && typeof value === 'object' && value.$oid) {
          parsed[key] = new mongoose.Types.ObjectId(value.$oid);
        } else if (value && typeof value === 'object' && value.$date) {
          parsed[key] = new Date(value.$date);
        } else if (value && typeof value === 'object' && !Array.isArray(value)) {
          parsed[key] = parseDocument(value);
        } else if (Array.isArray(value)) {
          parsed[key] = value.map(item => {
            if (item && typeof item === 'object' && item.$oid) {
              return new mongoose.Types.ObjectId(item.$oid);
            }
            return item;
          });
        } else {
          parsed[key] = value;
        }
      }
      return parsed;
    };

    // Insertar usuarios
    if (seedData.users && seedData.users.length > 0) {
      console.log('👤 Insertando usuarios...');
      const users = seedData.users.map(parseDocument);
      await User.insertMany(users);
      console.log(`✅ ${users.length} usuarios insertados`);
    }

    // Insertar comunidades
    if (seedData.comunidades && seedData.comunidades.length > 0) {
      console.log('🏘️  Insertando comunidades...');
      const comunidades = seedData.comunidades.map(parseDocument);
      await Comunidad.insertMany(comunidades);
      console.log(`✅ ${comunidades.length} comunidades insertadas`);
    }

    // Insertar miembros
    if (seedData.miembros && seedData.miembros.length > 0) {
      console.log('👥 Insertando miembros...');
      const miembros = seedData.miembros.map(parseDocument);
      await Miembro.insertMany(miembros);
      console.log(`✅ ${miembros.length} miembros insertados`);
    }

    // Insertar publicaciones
    if (seedData.publicaciones && seedData.publicaciones.length > 0) {
      console.log('📝 Insertando publicaciones...');
      const publicaciones = seedData.publicaciones.map(parseDocument);
      await Publicacion.insertMany(publicaciones);
      console.log(`✅ ${publicaciones.length} publicaciones insertadas`);
    }

    // Insertar comentarios
    if (seedData.comentarios && seedData.comentarios.length > 0) {
      console.log('💬 Insertando comentarios...');
      const comentarios = seedData.comentarios.map(parseDocument);
      await Comentario.insertMany(comentarios);
      console.log(`✅ ${comentarios.length} comentarios insertados`);
    }

    // Insertar reacciones
    if (seedData.reacciones && seedData.reacciones.length > 0) {
      console.log('❤️  Insertando reacciones...');
      const reacciones = seedData.reacciones.map(parseDocument);
      await Reaccion.insertMany(reacciones);
      console.log(`✅ ${reacciones.length} reacciones insertadas`);
    }

    // Insertar amistades
    if (seedData.amistades && seedData.amistades.length > 0) {
      console.log('🤝 Insertando amistades...');
      const amistades = seedData.amistades.map(parseDocument);
      await Amistad.insertMany(amistades);
      console.log(`✅ ${amistades.length} amistades insertadas`);
    }

    // Insertar notificaciones
    if (seedData.notificaciones && seedData.notificaciones.length > 0) {
      console.log('🔔 Insertando notificaciones...');
      const notificaciones = seedData.notificaciones.map(parseDocument);
      await Notificacion.insertMany(notificaciones);
      console.log(`✅ ${notificaciones.length} notificaciones insertadas`);
    }

    // Insertar solicitudes de amistad
    if (seedData.solicitudamistades && seedData.solicitudamistades.length > 0) {
      console.log('📨 Insertando solicitudes de amistad...');
      const solicitudes = seedData.solicitudamistades.map(parseDocument);
      await SolicitudAmistad.insertMany(solicitudes);
      console.log(`✅ ${solicitudes.length} solicitudes insertadas`);
    }

    // Insertar seguimientos
    if (seedData.seguimientos && seedData.seguimientos.length > 0) {
      console.log('👣 Insertando seguimientos...');
      const seguimientos = seedData.seguimientos.map(parseDocument);
      await Seguimiento.insertMany(seguimientos);
      console.log(`✅ ${seguimientos.length} seguimientos insertados`);
    }

    // Insertar reportes
    if (seedData.reportes && seedData.reportes.length > 0) {
      console.log('⚠️  Insertando reportes...');
      const reportes = seedData.reportes.map(parseDocument);
      await Reporte.insertMany(reportes);
      console.log(`✅ ${reportes.length} reportes insertados`);
    }

    console.log('\n🎉 ¡Base de datos poblada exitosamente!');
    console.log('📊 Resumen:');
    console.log(`   - Usuarios: ${await User.countDocuments()}`);
    console.log(`   - Comunidades: ${await Comunidad.countDocuments()}`);
    console.log(`   - Miembros: ${await Miembro.countDocuments()}`);
    console.log(`   - Publicaciones: ${await Publicacion.countDocuments()}`);
    console.log(`   - Comentarios: ${await Comentario.countDocuments()}`);
    console.log(`   - Reacciones: ${await Reaccion.countDocuments()}`);
    console.log(`   - Amistades: ${await Amistad.countDocuments()}`);
    console.log(`   - Notificaciones: ${await Notificacion.countDocuments()}`);
    console.log(`   - Solicitudes de Amistad: ${await SolicitudAmistad.countDocuments()}`);
    console.log(`   - Seguimientos: ${await Seguimiento.countDocuments()}`);
    console.log(`   - Reportes: ${await Reporte.countDocuments()}`);

  } catch (error) {
    console.error('❌ Error al poblar la base de datos:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Conexión cerrada');
    process.exit(0);
  }
}

// Ejecutar el script
seedDatabase();
