const mongoose = require('mongoose');

const solicitudAmistadSchema = new mongoose.Schema({
  idSolicitante: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  idUsuarioDestino: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  estado: { type: String, default: 'pendiente', enum: ['pendiente', 'aceptada', 'rechazada'] },
  idNotificacion: { type: mongoose.Schema.Types.ObjectId, ref: 'Notificacion', default: null }
}, { timestamps: true });

module.exports = mongoose.model('SolicitudAmistad', solicitudAmistadSchema);
