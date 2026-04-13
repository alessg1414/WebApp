// Seg-02: Middleware para verificar sesiones activas (30 min de inactividad)
const User = require('../models/user');

const checkSession = async (req, res, next) => {
  try {
    const userId = req.headers['x-user-id'] || req.body.userId || req.query.userId;
    
    if (!userId) {
      return res.status(401).json({ message: 'No autenticado. Sesión requerida.' });
    }

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    // Verificar si la sesión está activa
    if (!user.isSessionActive()) {
      return res.status(401).json({ 
        message: 'Sesión expirada por inactividad. Por favor, inicia sesión nuevamente.',
        sessionExpired: true
      });
    }

    // Actualizar última actividad
    await user.updateOne({ lastActivity: Date.now() });
    
    req.user = user;
    next();
  } catch (err) {
    console.error('Error en checkSession:', err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
};

module.exports = checkSession;
