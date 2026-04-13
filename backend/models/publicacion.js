const mongoose = require('mongoose');

const publicacionSchema = new mongoose.Schema({
  contenido: { type: String, required: true },
  imagen: { type: String, default: null },
  fecha: { type: Date, default: Date.now },
  idAutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  idComunidad: { type: mongoose.Schema.Types.ObjectId, ref: 'Comunidad', required: true },
  eliminadoPor: { type: String, trim: true },
  // Campo de privacidad: público (todos) o privado (solo amigos)
  privacidad: { type: String, enum: ['publico', 'amigos'], default: 'publico' }
}, { timestamps: true });

module.exports = mongoose.model('Publicacion', publicacionSchema);