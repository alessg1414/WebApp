const mongoose = require('mongoose');

const comunidadSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true, maxlength: 100 },
  descripcion: { type: String, trim: true },
  banner: { type: String, default: null }, // URL o base64 de la imagen del banner
  categoria: { type: String, trim: true },
  etiquetas: [{ type: String, trim: true }], // Array de etiquetas
  visibilidad: { type: String, enum: ['publica', 'privada'], default: 'publica' },
  reglas: { type: String, trim: true },
  idCreador: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fechaCreacion: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Comunidad', comunidadSchema);
