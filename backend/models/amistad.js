const mongoose = require('mongoose');

const amistadSchema = new mongoose.Schema({
  idUsuarioA: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  idUsuarioB: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  activo: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Amistad', amistadSchema);
