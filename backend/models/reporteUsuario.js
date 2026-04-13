const mongoose = require('mongoose');

const reporteUsuarioSchema = new mongoose.Schema({
  reportedUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reportingUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true },
  // Mod-01: Control de atención a reportes de usuarios
  estado: { type: String, enum: ['pendiente', 'en_revision', 'resuelto', 'rechazado'], default: 'pendiente' },
  fechaReporte: { type: Date, default: Date.now },
  fechaRevision: { type: Date },
  revisadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  accionTomada: { type: String },
  notasModeracion: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('ReporteUsuario', reporteUsuarioSchema);
