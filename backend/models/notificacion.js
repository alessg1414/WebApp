const mongoose = require('mongoose');

const notificacionSchema = new mongoose.Schema({
  texto: { type: String, required: true },
  tipo: { type: String, enum: ['like','comment','follow','friend_request','mention','custom'], default: 'custom' },
  fecha: { type: Date, default: Date.now },
  leida: { type: Boolean, default: false },
  idUsuarioDestino: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  idSender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // quien generó la acción
  idPublicacion: { type: mongoose.Schema.Types.ObjectId, ref: 'Publicacion', default: null },
  idComentario: { type: mongoose.Schema.Types.ObjectId, ref: 'Comentario', default: null },
  urlDestino: { type: String, default: null }, // por ejemplo "/app/post/xxxxx"
  meta: { type: mongoose.Schema.Types.Mixed, default: {} } // datos extra si necesitas
}, { timestamps: true });

notificacionSchema.index({ idUsuarioDestino: 1, leida: 1, fecha: -1 });

module.exports = mongoose.model('Notificacion', notificacionSchema);
