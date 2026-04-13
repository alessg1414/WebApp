const express = require('express');
const router = express.Router();
const Publicacion = require('../models/publicacion');

// GET /api/publicaciones - Obtener todas las publicaciones
router.get('/', async (req, res) => {
  try {
    const publicaciones = await Publicacion.find()
      .populate('idAutor', '_id name email')
      .populate('idComunidad', '_id nombre')
      .sort({ fecha: -1 });
    res.json(publicaciones);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/publicaciones/usuario/:idUsuario - Obtener publicaciones por usuario
router.get('/usuario/:idUsuario', async (req, res) => {
  try {
    const publicaciones = await Publicacion.find({ idAutor: req.params.idUsuario })
      .populate('idAutor', '_id name email')
      .populate('idComunidad', '_id nombre')
      .sort({ fecha: -1 });
    res.json(publicaciones);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/publicaciones/feed/:userId - Feed general (todas las publicaciones + comunidad del usuario)
router.get('/feed/:userId', async (req, res) => {
  try {
    const User = require('../models/user');
    const usuario = await User.findById(req.params.userId).select('idComunidad');

    let comunidadUsuario = usuario?.idComunidad || null;

    const filtro = {};

    // Si el usuario pertenece a una comunidad, incluir sus publicaciones
    if (comunidadUsuario) {
      filtro.$or = [
        { idComunidad: comunidadUsuario }, // publicaciones de su comunidad
        {} // todas las publicaciones
      ];
    }

    const publicaciones = await Publicacion.find(filtro)
      .populate('idAutor', 'name email')
      .populate('idComunidad', 'nombre')
      .sort({ fecha: -1 });

    res.json(publicaciones);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor al generar el feed.' });
  }
});


// GET /api/publicaciones/comunidad/:idComunidad
router.get('/comunidad/:idComunidad', async (req, res) => {
  try {
    const publicaciones = await Publicacion.find({ idComunidad: req.params.idComunidad })
      .populate('idAutor', '_id name email')
      .sort({ fecha: -1 });
    res.json(publicaciones);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/publicaciones/search?q=texto - Buscar publicaciones por contenido
router.get('/search', async (req, res) => {
  try {
    const { q, viewerId } = req.query;
    
    if (!q || q.trim() === '') {
      return res.status(400).json({ message: 'Debe proporcionar un termino de busqueda.' });
    }

    // Excluir publicaciones cuyo autor esté bloqueado por el viewer o que haya bloqueado al viewer
    let excludeAuthorIds = [];
    if (viewerId) {
      try {
        const User = require('../models/user');
        const viewer = await User.findById(viewerId).select('blockedUsers');
        if (viewer && Array.isArray(viewer.blockedUsers)) {
          excludeAuthorIds = excludeAuthorIds.concat(viewer.blockedUsers.map(id => id.toString()));
        }
        const blockedBy = await User.find({ blockedUsers: viewerId }).distinct('_id');
        excludeAuthorIds = excludeAuthorIds.concat(blockedBy.map(id => id.toString()));
        excludeAuthorIds = [...new Set(excludeAuthorIds)];
      } catch (err) {
        console.warn('Error resolving viewer blocked lists for posts:', err.message);
      }
    }

    const filter = { contenido: { $regex: q, $options: 'i' } };
    if (excludeAuthorIds.length) filter.idAutor = { $nin: excludeAuthorIds };

    const publicaciones = await Publicacion.find(filter)
      .populate('idAutor', 'name email')
      .populate('idComunidad', 'nombre')
      .sort({ fecha: -1 })
      .limit(20);

    res.json(publicaciones);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});


// GET /api/publicaciones/:id
router.get('/:id', async (req, res) => {
  try {
    const publicacion = await Publicacion.findById(req.params.id)
      .populate('idAutor', '_id name email')
      .populate('idComunidad', '_id nombre');
    if (!publicacion) return res.status(404).json({ message: 'Publicación no encontrada.' });
    res.json(publicacion);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// POST /api/publicaciones - Crear publicación con imagen en Base64
router.post('/', async (req, res) => {
  try {
    const { contenido, idAutor, idComunidad, imagen } = req.body;
    
    if (!contenido || !idAutor || !idComunidad) {
      return res.status(400).json({ message: 'Todos los campos son obligatorios.' });
    }

    const publicacion = await Publicacion.create({ 
      contenido, 
      idAutor, 
      idComunidad,
      imagen: imagen || null // Guardar Base64 directamente
    });
    
    const publicacionPopulada = await Publicacion.findById(publicacion._id)
      .populate('idAutor', '_id name email')
      .populate('idComunidad', '_id nombre');
    
    res.status(201).json(publicacionPopulada);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// PUT /api/publicaciones/:id
router.put('/:id', async (req, res) => {
  try {
    const { contenido, eliminadoPor, imagen } = req.body;
    
    const updateData = { contenido, eliminadoPor };
    if (imagen) updateData.imagen = imagen;
    
    const publicacion = await Publicacion.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('idAutor', '_id name email').populate('idComunidad', '_id nombre');

    if (!publicacion) return res.status(404).json({ message: 'Publicación no encontrada.' });
    res.json(publicacion);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// DELETE /api/publicaciones/:id
router.delete('/:id', async (req, res) => {
  try {
    const publicacion = await Publicacion.findByIdAndDelete(req.params.id);
    if (!publicacion) return res.status(404).json({ message: 'Publicación no encontrada.' });
    res.json({ message: 'Publicación eliminada correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

module.exports = router;