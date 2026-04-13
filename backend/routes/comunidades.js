const express = require('express');
const router = express.Router();
const Comunidad = require('../models/comunidad');

// GET /api/comunidades - Obtener todas las comunidades
router.get('/', async (req, res) => {
  try {
    const comunidades = await Comunidad.find().populate('idCreador', '_id name email').sort({ fechaCreacion: -1 });
    res.json(comunidades);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/comunidades/search?q=nombre - Buscar comunidades por nombre, categoría o etiquetas
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    
    const comunidades = await Comunidad.find({
      $or: [
        { nombre: { $regex: query, $options: 'i' } },
        { descripcion: { $regex: query, $options: 'i' } },
        { categoria: { $regex: query, $options: 'i' } },
        { etiquetas: { $regex: query, $options: 'i' } }
      ]
    }).populate('idCreador', '_id name email').sort({ fechaCreacion: -1 });
    
    res.json(comunidades);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// GET /api/comunidades/:id - Obtener una comunidad por ID
router.get('/:id', async (req, res) => {
  try {
    const comunidad = await Comunidad.findById(req.params.id).populate('idCreador', '_id name email');
    if (!comunidad) return res.status(404).json({ message: 'Comunidad no encontrada.' });
    res.json(comunidad);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// POST /api/comunidades - Crear una nueva comunidad
router.post('/', async (req, res) => {
  try {
    const { nombre, descripcion, banner, categoria, etiquetas, visibilidad, reglas, idCreador } = req.body;
    
    if (!nombre || !idCreador) {
      return res.status(400).json({ message: 'El nombre y el idCreador son obligatorios.' });
    }

    const comunidad = await Comunidad.create({ 
      nombre, 
      descripcion, 
      banner,
      categoria,
      etiquetas: Array.isArray(etiquetas) ? etiquetas : (etiquetas ? [etiquetas] : []),
      visibilidad,
      reglas,
      idCreador
    });
    
    const comunidadPopulado = await Comunidad.findById(comunidad._id).populate('idCreador', '_id name email');
    res.status(201).json(comunidadPopulado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// PUT /api/comunidades/:id - Actualizar una comunidad
router.put('/:id', async (req, res) => {
  try {
    const { nombre, descripcion, banner, categoria, etiquetas, visibilidad, reglas } = req.body;
    
    const comunidad = await Comunidad.findByIdAndUpdate(
      req.params.id,
      { 
        nombre, 
        descripcion, 
        banner,
        categoria,
        etiquetas: Array.isArray(etiquetas) ? etiquetas : (etiquetas ? [etiquetas] : []),
        visibilidad,
        reglas
      },
      { new: true, runValidators: true }
    ).populate('idCreador', '_id name email');

    if (!comunidad) return res.status(404).json({ message: 'Comunidad no encontrada.' });
    res.json(comunidad);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// DELETE /api/comunidades/:id - Eliminar una comunidad
router.delete('/:id', async (req, res) => {
  try {
    const comunidad = await Comunidad.findByIdAndDelete(req.params.id);
    if (!comunidad) return res.status(404).json({ message: 'Comunidad no encontrada.' });
    res.json({ message: 'Comunidad eliminada correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

module.exports = router;
