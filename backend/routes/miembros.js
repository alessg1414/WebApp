const express = require('express');
const router = express.Router();
const Miembro = require('../models/miembro');

// GET /api/miembros - Obtener todos los miembros
router.get('/', async (req, res) => {
  try {
    const miembros = await Miembro.find()
      .populate('idUsuario', 'name email')
      .populate('idComunidad', 'nombre')
      .sort({ fechaIngreso: -1 });
    res.json(miembros);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/miembros/comunidad/:idComunidad - Obtener miembros de una comunidad
router.get('/comunidad/:idComunidad', async (req, res) => {
  try {
    const miembros = await Miembro.find({ idComunidad: req.params.idComunidad })
      .populate('idUsuario', 'name email')
      .populate('idComunidad', 'nombre')
      .sort({ fechaIngreso: -1 });
    res.json(miembros);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/miembros/usuario/:idUsuario - Obtener comunidades de un usuario
router.get('/usuario/:idUsuario', async (req, res) => {
  try {
    const miembros = await Miembro.find({ idUsuario: req.params.idUsuario })
      .populate({
        path: 'idComunidad',
        select: 'nombre descripcion banner categoria etiquetas visibilidad reglas idCreador',
        populate: {
          path: 'idCreador',
          select: '_id name email'
        }
      })
      .sort({ fechaIngreso: -1 });
    res.json(miembros);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// POST /api/miembros - Agregar un miembro a una comunidad
router.post('/', async (req, res) => {
  try {
    const { idUsuario, idComunidad, rolComunidad } = req.body;
    
    if (!idUsuario || !idComunidad) {
      return res.status(400).json({ message: 'Los campos idUsuario e idComunidad son obligatorios.' });
    }

    // Verificar si ya es miembro
    const miembroExistente = await Miembro.findOne({ idUsuario, idComunidad });
    if (miembroExistente) {
      return res.status(409).json({ message: 'El usuario ya es miembro de esta comunidad.' });
    }

    const miembro = await Miembro.create({ idUsuario, idComunidad, rolComunidad });
    const miembroPopulado = await Miembro.findById(miembro._id)
      .populate('idUsuario', 'name email')
      .populate('idComunidad', 'nombre');
    
    res.status(201).json(miembroPopulado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// PUT /api/miembros/:id - Actualizar rol o estado de un miembro
router.put('/:id', async (req, res) => {
  try {
    const { rolComunidad, estado, nombreRolPersonalizado, permisos } = req.body;
    
    const updateData = {};
    if (rolComunidad !== undefined) updateData.rolComunidad = rolComunidad;
    if (estado !== undefined) updateData.estado = estado;
    if (nombreRolPersonalizado !== undefined) updateData.nombreRolPersonalizado = nombreRolPersonalizado;
    if (permisos !== undefined) updateData.permisos = permisos;
    
    const miembro = await Miembro.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('idUsuario', 'name email').populate('idComunidad', 'nombre');

    if (!miembro) return res.status(404).json({ message: 'Miembro no encontrado.' });
    res.json(miembro);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// UC-18: Asignar rol personalizado y permisos (solo owner o admin)
router.put('/:id/rol-personalizado', async (req, res) => {
  try {
    const { rolComunidad, nombreRolPersonalizado, permisos, requesterId } = req.body;
    
    const miembro = await Miembro.findById(req.params.id).populate('idComunidad');
    if (!miembro) return res.status(404).json({ message: 'Miembro no encontrado.' });

    // Verificar que el requester sea owner o admin
    const requester = await Miembro.findOne({ 
      idUsuario: requesterId, 
      idComunidad: miembro.idComunidad._id 
    });
    
    if (!requester || (!requester.permisos.puedeAsignarRoles && miembro.idComunidad.idCreador.toString() !== requesterId)) {
      return res.status(403).json({ message: 'No tienes permisos para asignar roles.' });
    }

    miembro.rolComunidad = rolComunidad || miembro.rolComunidad;
    miembro.nombreRolPersonalizado = nombreRolPersonalizado;
    if (permisos) miembro.permisos = { ...miembro.permisos, ...permisos };
    
    await miembro.save();
    res.json({ message: 'Rol y permisos actualizados.', miembro });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// UC-27: Suspender usuario de la comunidad (moderador/owner)
router.put('/:id/suspender', async (req, res) => {
  try {
    const { requesterId, razon } = req.body;
    
    const miembro = await Miembro.findById(req.params.id).populate('idComunidad');
    if (!miembro) return res.status(404).json({ message: 'Miembro no encontrado.' });

    const requester = await Miembro.findOne({ 
      idUsuario: requesterId, 
      idComunidad: miembro.idComunidad._id 
    });
    
    if (!requester || !requester.permisos.puedeSuspenderUsuarios) {
      return res.status(403).json({ message: 'No tienes permisos para suspender usuarios.' });
    }

    miembro.estado = 0; // Suspendido
    await miembro.save();
    
    res.json({ message: 'Usuario suspendido.', razon });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// UC-27: Expulsar usuario de la comunidad (moderador/owner)
router.delete('/:id/expulsar', async (req, res) => {
  try {
    const { requesterId } = req.body;
    
    const miembro = await Miembro.findById(req.params.id).populate('idComunidad');
    if (!miembro) return res.status(404).json({ message: 'Miembro no encontrado.' });

    const requester = await Miembro.findOne({ 
      idUsuario: requesterId, 
      idComunidad: miembro.idComunidad._id 
    });
    
    if (!requester || !requester.permisos.puedeExpulsarUsuarios) {
      return res.status(403).json({ message: 'No tienes permisos para expulsar usuarios.' });
    }

    await miembro.deleteOne();
    res.json({ message: 'Usuario expulsado de la comunidad.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// DELETE /api/miembros/:id - Eliminar un miembro de una comunidad
router.delete('/:id', async (req, res) => {
  try {
    const miembro = await Miembro.findByIdAndDelete(req.params.id);
    if (!miembro) return res.status(404).json({ message: 'Miembro no encontrado.' });
    res.json({ message: 'Miembro eliminado correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

module.exports = router;
