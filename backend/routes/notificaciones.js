const express = require('express');
const router = express.Router();
const Notificacion = require('../models/notificacion');

// GET - obtener notificaciones de un usuario
router.get('/:idUsuario', async (req, res) => {
  try {
    const notificaciones = await Notificacion.find({
      idUsuarioDestino: req.params.idUsuario
    })
      .sort({ createdAt: -1 })
      .limit(30)
      .populate('idSender', 'name email')
      .populate('idPublicacion')
      .populate('idComentario');

    res.json(notificaciones);
  } catch (err) {
    console.error("❌ Error al obtener notificaciones:", err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// DELETE - eliminar notificación
router.delete('/:id', async (req, res) => {
  try {
    const notificacion = await Notificacion.findByIdAndDelete(req.params.id);
    if (!notificacion) return res.status(404).json({ message: 'Notificación no encontrada.' });
    res.json({ message: 'Notificación eliminada correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

module.exports = router;
