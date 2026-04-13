const express = require('express');
const router = express.Router();
const User = require('../models/user');
const mongoose = require('mongoose');

// PUT /api/usuarios/:id/password - Cambiar contraseña (verifica contraseña actual)
router.put('/:id/password', async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) return res.status(400).json({ message: 'Faltan campos.' });

    console.log('[PUT /api/usuarios/:id/password] params.id=', req.params.id);
    const usuario = await User.findById(req.params.id);
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });

    const match = await usuario.comparePassword(oldPassword);
    if (!match) return res.status(401).json({ message: 'Contraseña actual incorrecta.' });

    usuario.password = newPassword; // pre-save hook en el modelo se encargará del hash
    const before = usuario.password;
    await usuario.save();
    console.log('[PUT password] password changed for user', usuario._id.toString());
    res.json({ message: 'Contraseña actualizada correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// PUT /api/usuarios/:id/privacy - Actualizar configuraciones de privacidad
router.put('/:id/privacy', async (req, res) => {
  try {
    const { privacySettings } = req.body;
    if (!privacySettings) return res.status(400).json({ message: 'Faltan campos.' });

    const usuario = await User.findByIdAndUpdate(
      req.params.id,
      { privacySettings },
      { new: true, runValidators: true }
    ).select('-password');

    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });
    res.json(usuario);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// PATCH /api/usuarios/:id/deactivate - Desactivar cuenta (soft)
router.patch('/:id/deactivate', async (req, res) => {
  try {
    const usuario = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });
    res.json({ message: 'Cuenta desactivada.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// POST /api/usuarios/:id/block - Bloquear a otro usuario
router.post('/:id/block', async (req, res) => {
  try {
    const { targetUsername } = req.body;
    console.log('[POST /api/usuarios/:id/block] params.id=', req.params.id, 'body=', req.body);
    if (!targetUsername) return res.status(400).json({ message: 'Falta targetUsername.' });

    // buscar por username, email o nombre (fallback)
    const target = await User.findOne({ username: targetUsername })
      || await User.findOne({ email: targetUsername })
      || await User.findOne({ name: targetUsername });
    if (!target) return res.status(404).json({ message: 'Usuario a bloquear no encontrado.' });

    const usuario = await User.findById(req.params.id);
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });

    const tid = target._id.toString();
    if (!usuario.blockedUsers.map(u => u.toString()).includes(tid)) {
      usuario.blockedUsers.push(target._id);
      await usuario.save();
    }
    console.log('[POST /api/usuarios/:id/block] saved block for', req.params.id, '->', target._id.toString());
    res.json({ message: 'Usuario bloqueado.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// POST /api/usuarios/:id/unblock - Desbloquear usuario
router.post('/:id/unblock', async (req, res) => {
  try {
    const { targetUsername } = req.body;
    console.log('[POST /api/usuarios/:id/unblock] params.id=', req.params.id, 'body=', req.body);
    if (!targetUsername) return res.status(400).json({ message: 'Falta targetUsername.' });

    const target = await User.findOne({ username: targetUsername })
      || await User.findOne({ email: targetUsername })
      || await User.findOne({ name: targetUsername });
    if (!target) return res.status(404).json({ message: 'Usuario a desbloquear no encontrado.' });

    const usuario = await User.findById(req.params.id);
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });

    const tid = target._id.toString();
    usuario.blockedUsers = usuario.blockedUsers.filter(u => u.toString() !== tid);
    await usuario.save();
    console.log('[POST /api/usuarios/:id/unblock] removed block for', req.params.id, '->', target._id.toString());
    res.json({ message: 'Usuario desbloqueado.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/usuarios - Obtener todos los usuarios
router.get('/', async (req, res) => {
  try {
    const usuarios = await User.find().select('-password');
    res.json(usuarios);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/usuarios/search?q=nombre - Buscar usuarios por nombre
router.get('/buscar', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.trim() === '') {
      return res.status(400).json({ message: 'Debe proporcionar un término de búsqueda.' });
    }

    const usuarios = await User.find({
      $or: [
        { nombre: { $regex: q, $options: 'i' } },
        { correoElectronico: { $regex: q, $options: 'i' } }
      ],
      activo: true
    })
      .select('-password')
      .limit(20);

    res.json(usuarios);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

router.get('/search', async (req, res) => {
  try {
    const { q, viewerId } = req.query;
    
    if (!q || q.trim() === '') {
      return res.status(400).json({ message: 'Debe proporcionar un termino de busqueda.' });
    }

    // Excluir usuarios bloqueados por el que busca o que bloquearon al que busca
    let excludeIds = [];
    if (viewerId) {
      try {
        const viewer = await User.findById(viewerId).select('blockedUsers');
        if (viewer && Array.isArray(viewer.blockedUsers)) {
          excludeIds = excludeIds.concat(viewer.blockedUsers.map(id => id.toString()));
        }
        const blockedBy = await User.find({ blockedUsers: viewerId }).distinct('_id');
        excludeIds = excludeIds.concat(blockedBy.map(id => id.toString()));
        // dedupe
        excludeIds = [...new Set(excludeIds)];
      } catch (err) {
        console.warn('Error resolving viewer blocked lists:', err.message);
      }
    }

    const filter = {
      name: { $regex: q, $options: 'i' },
      estado: 1
    };
    if (excludeIds.length) filter._id = { $nin: excludeIds };

    const usuarios = await User.find(filter)
      .select('-password')
      .limit(20);

    res.json(usuarios);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/usuarios/recommendations/:userId - Recomendaciones de amigos
router.get('/recommendations/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = parseInt(req.query.limit) || 5; // Por defecto 5 recomendaciones

    // Obtener comunidades del usuario
    const Miembro = require('../models/miembro');
    const miembros = await Miembro.find({ idUsuario: userId });
    const comunidadesIds = miembros.map(m => m.idComunidad);

    // Buscar usuarios en las mismas comunidades (excluyendo al usuario actual)
    const usuariosEnMismasComunidades = await Miembro.find({
      idComunidad: { $in: comunidadesIds },
      idUsuario: { $ne: userId }
    }).distinct('idUsuario');
    const mongoose = require('mongoose');
    const userObjectId = new mongoose.Types.ObjectId(userId);

    // Obtener info de esos usuarios
    let recomendados = await User.find({
      _id: { $in: usuariosEnMismasComunidades, $ne: userObjectId }, // Excluir usuario actual
      estado: 1
    })

    // Si no hay suficientes, agregar usuarios aleatorios activos
    if (recomendados.length < limit) {
      const faltantes = limit - recomendados.length;
      const idsExcluir = [...recomendados.map(u => u._id), userObjectId];
      
      const aleatorios = await User.aggregate([
        { 
          $match: { 
            _id: { $nin: idsExcluir },
            estado: 1 
          } 
        },
        { $sample: { size: faltantes } }
      ]);

      recomendados = [...recomendados, ...aleatorios];
    }

    res.json(recomendados);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/usuarios/:id - Obtener un usuario por ID
router.get('/:id', async (req, res) => {
  try {
    const usuario = await User.findById(req.params.id).select('-password');
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });
    res.json(usuario);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/usuarios/email/:email - Buscar usuario por email
router.get('/email/:email', async (req, res) => {
  try {
    const usuario = await User.findOne({ email: req.params.email }).select('-password');
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });
    res.json(usuario);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});


// PUT /api/usuarios/:id - Actualizar perfil de usuario
router.put('/:id', async (req, res) => {
  try {
    const { name, email, fotoPerfil, biografia, ubicacion, rol } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (fotoPerfil) updateData.fotoPerfil = fotoPerfil;
    if (biografia !== undefined) updateData.biografia = biografia;
    if (ubicacion !== undefined) updateData.ubicacion = ubicacion;
    if (rol) updateData.rol = rol;

    const usuario = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });
    res.json(usuario);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// PATCH /api/usuarios/:id/suspender - Suspender usuario (admin)
router.patch('/:id/suspender', async (req, res) => {
  try {
    const usuario = await User.findByIdAndUpdate(
      req.params.id,
      { activo: false },
      { new: true }
    ).select('-password');
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });
    res.json({ message: 'Usuario suspendido correctamente.', usuario });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// PATCH /api/usuarios/:id/reactivar - Reactivar usuario (admin)
router.patch('/:id/reactivar', async (req, res) => {
  try {
    const usuario = await User.findByIdAndUpdate(
      req.params.id,
      { activo: true },
      { new: true }
    ).select('-password');
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });
    res.json({ message: 'Usuario reactivado correctamente.', usuario });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// DELETE /api/usuarios/:id - Eliminar un usuario
router.delete('/:id', async (req, res) => {
  try {
    const usuario = await User.findByIdAndDelete(req.params.id);
    if (!usuario) return res.status(404).json({ message: 'Usuario no encontrado.' });
    res.json({ message: 'Usuario eliminado correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

module.exports = router;
