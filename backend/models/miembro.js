const mongoose = require('mongoose');

const miembroSchema = new mongoose.Schema({
  idUsuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  idComunidad: { type: mongoose.Schema.Types.ObjectId, ref: 'Comunidad', required: true },
  fechaIngreso: { type: Date, default: Date.now },
  rolComunidad: { type: String, default: 'miembro' },
  nombreRolPersonalizado: { type: String }, // Permite títulos personalizados
  permisos: {
    puedePublicar: { type: Boolean, default: true },
    puedeComentary: { type: Boolean, default: true },
    puedeEliminarPublicaciones: { type: Boolean, default: false },
    puedeSuspenderUsuarios: { type: Boolean, default: false },
    puedeExpulsarUsuarios: { type: Boolean, default: false },
    puedeAsignarRoles: { type: Boolean, default: false },
    puedeEditarComunidad: { type: Boolean, default: false }
  },
  estado: { type: Number, default: 1 }
}, { timestamps: true });

module.exports = mongoose.model('Miembro', miembroSchema);
