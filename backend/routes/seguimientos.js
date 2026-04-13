const express = require('express');
const router = express.Router();
const Seguimiento = require('../models/seguimiento');
const User = require('../models/user');

// GET /api/seguimientos/seguidores/:idUsuario - Obtener seguidores de un usuario
router.get('/seguidores/:idUsuario', async (req, res) => {
  try {
    const seguidores = await Seguimiento.find({ 
      idSeguido: req.params.idUsuario,
      activo: true 
    })
      .populate('idSeguidor', 'name email fotoPerfil bio')
      .sort({ createdAt: -1 });
    res.json(seguidores);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/seguimientos/siguiendo/:idUsuario - Obtener usuarios que sigue un usuario
router.get('/siguiendo/:idUsuario', async (req, res) => {
  try {
    const siguiendo = await Seguimiento.find({ 
      idSeguidor: req.params.idUsuario,
      activo: true 
    })
      .populate('idSeguido', 'name email fotoPerfil bio')
      .sort({ createdAt: -1 });
    res.json(siguiendo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// POST /api/seguimientos - Seguir a un usuario
router.post('/', async (req, res) => {
  try {
    const { idSeguidor, idSeguido } = req.body;
    
    if (!idSeguidor || !idSeguido) {
      return res.status(400).json({ message: 'Los campos idSeguidor e idSeguido son obligatorios.' });
    }

    if (idSeguidor === idSeguido) {
      return res.status(400).json({ message: 'No puedes seguirte a ti mismo.' });
    }

    // Verificar si ya existe el seguimiento
    const seguimientoExistente = await Seguimiento.findOne({ idSeguidor, idSeguido });

    if (seguimientoExistente) {
      if (seguimientoExistente.activo) {
        return res.status(409).json({ message: 'Ya sigues a este usuario.' });
      } else {
        // Reactivar seguimiento
        seguimientoExistente.activo = true;
        await seguimientoExistente.save();
        return res.json(seguimientoExistente);
      }
    }

    const seguimiento = await Seguimiento.create({ idSeguidor, idSeguido, activo: true });
    
    const seguimientoPopulado = await Seguimiento.findById(seguimiento._id)
      .populate('idSeguidor', 'name email fotoPerfil')
      .populate('idSeguido', 'name email fotoPerfil');
    
    res.status(201).json(seguimientoPopulado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// DELETE /api/seguimientos - Dejar de seguir a un usuario
router.delete('/', async (req, res) => {
  try {
    const { idSeguidor, idSeguido } = req.body;
    
    if (!idSeguidor || !idSeguido) {
      return res.status(400).json({ message: 'Los campos idSeguidor e idSeguido son obligatorios.' });
    }

    const seguimiento = await Seguimiento.findOneAndUpdate(
      { idSeguidor, idSeguido },
      { activo: false },
      { new: true }
    );

    if (!seguimiento) {
      return res.status(404).json({ message: 'No sigues a este usuario.' });
    }

    res.json({ message: 'Has dejado de seguir a este usuario.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

module.exports = router;
