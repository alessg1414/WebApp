const mongoose = require('mongoose');

const reporteSchema = new mongoose.Schema({
  idPublicacion: { type: mongoose.Schema.Types.ObjectId, ref: 'Publicacion', required: true },
  idUsuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reporte: { type: String, required: true },
  // Mod-01: Control de atención a reportes
  estado: { type: String, enum: ['pendiente', 'en_revision', 'resuelto', 'rechazado'], default: 'pendiente' },
  fechaReporte: { type: Date, default: Date.now },
  fechaRevision: { type: Date },
  revisadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  accionTomada: { type: String },
  notasModeracion: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Reporte', reporteSchema);
