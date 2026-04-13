const express = require('express');
const router = express.Router();
const Reporte = require('../models/reporte');
const ReporteUsuario = require('../models/reporteUsuario');
const User = require('../models/user');

// GET /api/reportes - Obtener todos los reportes
router.get('/', async (req, res) => {
  try {
    const reportes = await Reporte.find()
      .populate('idPublicacion')
      .populate('idUsuario', 'name email')
      .sort({ createdAt: -1 });
    res.json(reportes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/reportes/publicacion/:idPublicacion - Obtener reportes de una publicación
router.get('/publicacion/:idPublicacion', async (req, res) => {
  try {
    const reportes = await Reporte.find({ idPublicacion: req.params.idPublicacion })
      .populate('idUsuario', 'name email')
      .sort({ createdAt: -1 });
    res.json(reportes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// POST /api/reportes - Crear un reporte
router.post('/', async (req, res) => {
  try {
    const { idPublicacion, idUsuario, reporte } = req.body;
    
    if (!idPublicacion || !idUsuario || !reporte) {
      return res.status(400).json({ message: 'Todos los campos son obligatorios.' });
    }

    const nuevoReporte = await Reporte.create({ idPublicacion, idUsuario, reporte });
    const reportePopulado = await Reporte.findById(nuevoReporte._id)
      .populate('idPublicacion')
      .populate('idUsuario', 'name email');
    
    res.status(201).json(reportePopulado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// POST /api/reportes/usuario - Reportar a un usuario
router.post('/usuario', async (req, res) => {
  try {
    console.log('[POST /api/reportes/usuario] body=', req.body);
    // Accept usernames (preferred) or ids. Resolve to user ids.
    const { reportedUsername, reportingUsername, reportedUser, reportingUser, reason } = req.body;
    if (!reason) return res.status(400).json({ message: 'Falta motivo.' });

    const User = require('../models/user');

    let reported = null;
    let reporting = null;

    if (reportedUsername) {
      reported = await User.findOne({ username: reportedUsername })
        || await User.findOne({ name: reportedUsername })
        || await User.findOne({ email: reportedUsername });
    } else if (reportedUser) {
      reported = await User.findById(reportedUser);
    }

    if (reportingUsername) {
      reporting = await User.findOne({ username: reportingUsername })
        || await User.findOne({ name: reportingUsername })
        || await User.findOne({ email: reportingUsername });
    } else if (reportingUser) {
      reporting = await User.findById(reportingUser);
    }

    if (!reported || !reporting) {
      return res.status(400).json({ message: 'No se pudo resolver usuarios (reported/reporting).' });
    }

    const nuevo = await ReporteUsuario.create({ reportedUser: reported._id, reportingUser: reporting._id, reason });
    const pop = await ReporteUsuario.findById(nuevo._id)
      .populate('reportedUser', 'name email username')
      .populate('reportingUser', 'name email username');
    res.status(201).json(pop);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// PATCH /api/reportes/:id/resolver - Resolver un reporte (admin)
router.patch('/:id/resolver', async (req, res) => {
  try {
    const { accion } = req.body; // 'eliminar' o 'rechazar'
    
    const reporte = await Reporte.findById(req.params.id);
    if (!reporte) return res.status(404).json({ message: 'Reporte no encontrado.' });

    if (accion === 'eliminar') {
      // Si el reporte es de una publicación, eliminarla
      if (reporte.idPublicacion) {
        const Publicacion = require('../models/publicacion');
        await Publicacion.findByIdAndDelete(reporte.idPublicacion);
      }
      reporte.estado = 'resuelto';
    } else {
      reporte.estado = 'rechazado';
    }

    await reporte.save();
    res.json({ message: 'Reporte procesado correctamente.', reporte });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// Mod-01: Atender reporte (moderador/admin)
router.put('/:id/atender', async (req, res) => {
  try {
    const { moderadorId, accionTomada, notasModeracion, nuevoEstado } = req.body;
    
    const reporte = await Reporte.findById(req.params.id);
    if (!reporte) return res.status(404).json({ message: 'Reporte no encontrado.' });

    // Verificar permisos de moderador
    const moderador = await User.findById(moderadorId);
    if (!moderador || (moderador.rol !== 'moderador' && moderador.rol !== 'admin')) {
      return res.status(403).json({ message: 'No tienes permisos de moderación.' });
    }

    reporte.estado = nuevoEstado || 'en_revision';
    reporte.fechaRevision = Date.now();
    reporte.revisadoPor = moderadorId;
    if (accionTomada) reporte.accionTomada = accionTomada;
    if (notasModeracion) reporte.notasModeracion = notasModeracion;

    await reporte.save();
    
    res.json({ 
      message: 'Reporte atendido correctamente.', 
      reporte,
      tiempoRespuesta: Math.ceil((Date.now() - reporte.fechaReporte) / (1000 * 60 * 60)) + ' horas'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// Mod-01: Obtener reportes pendientes con tiempo de espera
router.get('/pendientes', async (req, res) => {
  try {
    const reportes = await Reporte.find({ estado: 'pendiente' })
      .populate('idPublicacion')
      .populate('idUsuario', 'name email')
      .sort({ fechaReporte: 1 });

    const reportesConTiempo = reportes.map(r => {
      const horasEspera = Math.ceil((Date.now() - r.fechaReporte) / (1000 * 60 * 60));
      return {
        ...r.toObject(),
        horasEspera,
        urgente: horasEspera > 48 // Mod-01: Marcar si excede 48h
      };
    });

    res.json(reportesConTiempo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// DELETE /api/reportes/:id - Eliminar un reporte
router.delete('/:id', async (req, res) => {
  try {
    const reporte = await Reporte.findByIdAndDelete(req.params.id);
    if (!reporte) return res.status(404).json({ message: 'Reporte no encontrado.' });
    res.json({ message: 'Reporte eliminado correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

module.exports = router;
