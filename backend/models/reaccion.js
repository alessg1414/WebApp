const mongoose = require('mongoose');

const reaccionSchema = new mongoose.Schema({
  tipoReaccion: { type: String, required: true, enum: ['like', 'love', 'haha', 'wow', 'sad', 'angry'] },
  idPublicacion: { type: mongoose.Schema.Types.ObjectId, ref: 'Publicacion', required: true },
  idUsuario: { type: String, required: true },
  idComentario: { type: mongoose.Schema.Types.ObjectId, ref: 'Comentario', default: null }
}, { timestamps: true });

module.exports = mongoose.model('Reaccion', reaccionSchema);
