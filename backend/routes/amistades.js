const express = require('express');
const router = express.Router();
const Amistad = require('../models/amistad');
const User = require('../models/user');

// GET /api/amistades - Obtener todas las amistades
router.get('/', async (req, res) => {
  try {
    const amistades = await Amistad.find()
      .populate('idUsuarioA', 'name email')
      .populate('idUsuarioB', 'name email')
      .sort({ createdAt: -1 });
    res.json(amistades);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/amistades/usuario/:idUsuario - Obtener amigos de un usuario
router.get('/usuario/:idUsuario', async (req, res) => {
  try {
    const amistades = await Amistad.find({
      $or: [
        { idUsuarioA: req.params.idUsuario },
        { idUsuarioB: req.params.idUsuario }
      ],
      activo: true
    }).populate('idUsuarioA', 'name email').populate('idUsuarioB', 'name email');

    // Formatear para devolver solo el amigo (no el usuario que consulta)
    const amigos = amistades.map(amistad => {
      if (amistad.idUsuarioA._id.toString() === req.params.idUsuario) {
        return {
          _id: amistad._id,
          amigo: amistad.idUsuarioB,
          activo: amistad.activo
        };
      } else {
        return {
          _id: amistad._id,
          amigo: amistad.idUsuarioA,
          activo: amistad.activo
        };
      }
    });

    res.json(amigos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// POST /api/amistades - Crear una amistad
router.post('/', async (req, res) => {
  try {
    const { idUsuarioA, idUsuarioB } = req.body;
    
    if (!idUsuarioA || !idUsuarioB) {
      return res.status(400).json({ message: 'Los campos idUsuarioA e idUsuarioB son obligatorios.' });
    }

    if (idUsuarioA === idUsuarioB) {
      return res.status(400).json({ message: 'No puedes ser amigo de ti mismo.' });
    }

    // Verificar si ya existe la amistad
    const amistadExistente = await Amistad.findOne({
      $or: [
        { idUsuarioA, idUsuarioB },
        { idUsuarioA: idUsuarioB, idUsuarioB: idUsuarioA }
      ]
    });

    if (amistadExistente) {
      return res.status(409).json({ message: 'La amistad ya existe.' });
    }

    const amistad = await Amistad.create({ idUsuarioA, idUsuarioB });
    const amistadPopulada = await Amistad.findById(amistad._id)
      .populate('idUsuarioA', 'name email')
      .populate('idUsuarioB', 'name email');
    
    res.status(201).json(amistadPopulada);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// PUT /api/amistades/:id - Actualizar estado de amistad
router.put('/:id', async (req, res) => {
  try {
    const { activo } = req.body;
    
    const amistad = await Amistad.findByIdAndUpdate(
      req.params.id,
      { activo },
      { new: true, runValidators: true }
    ).populate('idUsuarioA', 'name email').populate('idUsuarioB', 'name email');

    if (!amistad) return res.status(404).json({ message: 'Amistad no encontrada.' });
    res.json(amistad);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// DELETE /api/amistades/:id - Eliminar una amistad
router.delete('/:id', async (req, res) => {
  try {
    const amistad = await Amistad.findByIdAndDelete(req.params.id);
    if (!amistad) return res.status(404).json({ message: 'Amistad no encontrada.' });
    res.json({ message: 'Amistad eliminada correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

module.exports = router;
