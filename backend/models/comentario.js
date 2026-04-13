const mongoose = require('mongoose');

const comentarioSchema = new mongoose.Schema({
  texto: { type: String, required: true },
  fecha: { type: Date, default: Date.now },
  idAutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  idPublicacion: { type: mongoose.Schema.Types.ObjectId, ref: 'Publicacion', required: true },
  eliminadoPor: { type: String, trim: true },
  idparent: { type: mongoose.Schema.Types.ObjectId, ref: 'Comentario', default: null }
}, { timestamps: true });

module.exports = mongoose.model('Comentario', comentarioSchema);
