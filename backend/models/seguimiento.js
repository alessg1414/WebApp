const mongoose = require('mongoose');

const seguimientoSchema = new mongoose.Schema({
  idSeguidor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  idSeguido: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  activo: { type: Boolean, default: true }
}, { timestamps: true });

// Índice compuesto para evitar duplicados
seguimientoSchema.index({ idSeguidor: 1, idSeguido: 1 }, { unique: true });

module.exports = mongoose.model('Seguimiento', seguimientoSchema);
