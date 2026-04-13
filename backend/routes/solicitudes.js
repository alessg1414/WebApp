const express = require('express');
const router = express.Router();
const SolicitudAmistad = require('../models/solicitudAmistad');
const Amistad = require('../models/amistad');
const Notificacion = require('../models/notificacion');

// GET /api/solicitudes - Obtener todas las solicitudes
router.get('/', async (req, res) => {
  try {
    const solicitudes = await SolicitudAmistad.find()
      .populate('idSolicitante', 'name email')
      .populate('idUsuarioDestino', 'name email')
      .sort({ createdAt: -1 });
    res.json(solicitudes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/solicitudes/usuario/:idUsuario - Obtener solicitudes recibidas de un usuario
router.get('/usuario/:idUsuario', async (req, res) => {
  try {
    const solicitudes = await SolicitudAmistad.find({ 
      idUsuarioDestino: req.params.idUsuario,
      estado: 'pendiente'
    })
      .populate('idSolicitante', 'name email')
      .populate('idUsuarioDestino', 'name email')
      .sort({ createdAt: -1 });
    res.json(solicitudes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/solicitudes/recibidas/:idUsuario - Obtener solicitudes recibidas por un usuario
router.get('/recibidas/:idUsuario', async (req, res) => {
  try {
    const solicitudes = await SolicitudAmistad.find({ 
      idUsuarioDestino: req.params.idUsuario,
      estado: 'pendiente'
    })
      .populate('idSolicitante', 'name email')
      .populate('idUsuarioDestino', 'name email')
      .sort({ createdAt: -1 });
    res.json(solicitudes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/solicitudes/enviadas/:idUsuario - Obtener solicitudes enviadas por un usuario
router.get('/enviadas/:idUsuario', async (req, res) => {
  try {
    const solicitudes = await SolicitudAmistad.find({ 
      idSolicitante: req.params.idUsuario
    })
      .populate('idSolicitante', 'name email')
      .populate('idUsuarioDestino', 'name email')
      .sort({ createdAt: -1 });
    res.json(solicitudes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// POST /api/solicitudes - Enviar una solicitud de amistad
router.post('/', async (req, res) => {
  try {
    const { idSolicitante, idUsuarioDestino } = req.body;
    
    if (!idSolicitante || !idUsuarioDestino) {
      return res.status(400).json({ message: 'Los campos idSolicitante e idUsuarioDestino son obligatorios.' });
    }

    if (idSolicitante === idUsuarioDestino) {
      return res.status(400).json({ message: 'No puedes enviarte una solicitud a ti mismo.' });
    }

    // Verificar si ya existe una solicitud pendiente
    const solicitudExistente = await SolicitudAmistad.findOne({
      $or: [
        { idSolicitante, idUsuarioDestino, estado: 'pendiente' },
        { idSolicitante: idUsuarioDestino, idUsuarioDestino: idSolicitante, estado: 'pendiente' }
      ]
    });

    if (solicitudExistente) {
      return res.status(409).json({ message: 'Ya existe una solicitud pendiente.' });
    }

    // Crear notificación
    const notificacion = await Notificacion.create({
      texto: 'Te ha enviado una solicitud de amistad',
      idUsuarioDestino
    });

    const solicitud = await SolicitudAmistad.create({ 
      idSolicitante, 
      idUsuarioDestino,
      idNotificacion: notificacion._id
    });

    const solicitudPopulada = await SolicitudAmistad.findById(solicitud._id)
      .populate('idSolicitante', 'name email')
      .populate('idUsuarioDestino', 'name email');
    
    res.status(201).json(solicitudPopulada);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// PUT /api/solicitudes/:id/aceptar - Aceptar una solicitud de amistad
router.put('/:id/aceptar', async (req, res) => {
  try {
    const solicitud = await SolicitudAmistad.findById(req.params.id);
    
    if (!solicitud) {
      return res.status(404).json({ message: 'Solicitud no encontrada.' });
    }

    if (solicitud.estado !== 'pendiente') {
      return res.status(400).json({ message: 'La solicitud ya fue procesada.' });
    }

    // Actualizar estado de la solicitud
    solicitud.estado = 'aceptada';
    await solicitud.save();

    // Crear la amistad
    await Amistad.create({
      idUsuarioA: solicitud.idSolicitante,
      idUsuarioB: solicitud.idUsuarioDestino,
      activo: true
    });

    res.json({ message: 'Solicitud aceptada correctamente.', solicitud });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// PUT /api/solicitudes/:id/rechazar - Rechazar una solicitud de amistad
router.put('/:id/rechazar', async (req, res) => {
  try {
    const solicitud = await SolicitudAmistad.findById(req.params.id);
    
    if (!solicitud) {
      return res.status(404).json({ message: 'Solicitud no encontrada.' });
    }

    if (solicitud.estado !== 'pendiente') {
      return res.status(400).json({ message: 'La solicitud ya fue procesada.' });
    }

    solicitud.estado = 'rechazada';
    await solicitud.save();

    res.json({ message: 'Solicitud rechazada.', solicitud });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// DELETE /api/solicitudes/:id - Eliminar una solicitud
router.delete('/:id', async (req, res) => {
  try {
    const solicitud = await SolicitudAmistad.findByIdAndDelete(req.params.id);
    if (!solicitud) return res.status(404).json({ message: 'Solicitud no encontrada.' });
    res.json({ message: 'Solicitud eliminada correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

module.exports = router;
