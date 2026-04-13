const express = require('express');
const router = express.Router();
const Comunidad = require('../models/comunidad');
const Miembro = require('../models/miembro');

// DELETE /api/test/reset - Eliminar todas las comunidades y membresías (solo para testing)
router.delete('/reset', async (req, res) => {
  try {
    // Eliminar todas las membresías
    await Miembro.deleteMany({});
    
    // Eliminar todas las comunidades
    await Comunidad.deleteMany({});
    
    res.json({ 
      message: 'Base de datos reseteada. Todas las comunidades y membresías han sido eliminadas.',
      deletedComunidades: true,
      deletedMiembros: true
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al resetear la base de datos.', error: err.message });
  }
});

module.exports = router;
