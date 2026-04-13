const express = require('express');
const router = express.Router();
const User = require('../models/user');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Registro
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: 'Todos los campos son obligatorios.' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'El correo ya está registrado.' });

    const user = new User({ name, email, password });
    await user.save();

    res.status(201).json({
      message: 'Usuario registrado correctamente.',
      user: { _id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al registrar usuario', error });
  }
});

// POST /api/auth/login - Con Seg-03: máximo 5 intentos
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if(!email || !password) {
      return res.status(400).json({ message: 'Correo y contraseña son obligatorios.' });
    }

    const user = await User.findOne({ email });
    if(!user) return res.status(401).json({ message: 'Credenciales inválidas.' });

    // Seg-03: Verificar si la cuenta está bloqueada
    if (user.isLocked()) {
      const minutesLeft = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(423).json({ 
        message: `Cuenta bloqueada temporalmente. Intenta de nuevo en ${minutesLeft} minuto(s).` 
      });
    }

    const isMatch = await user.comparePassword(password);
    if(!isMatch) {
      // Incrementar intentos fallidos
      await user.incLoginAttempts();
      const attemptsLeft = 5 - (user.failedLoginAttempts + 1);
      
      if (attemptsLeft <= 0) {
        return res.status(423).json({ 
          message: 'Cuenta bloqueada por 15 minutos debido a múltiples intentos fallidos.' 
        });
      }
      
      return res.status(401).json({ 
        message: `Credenciales inválidas. ${attemptsLeft} intento(s) restante(s).` 
      });
    }

    // Login exitoso: resetear intentos y actualizar actividad
    await user.resetLoginAttempts();
    await user.updateOne({ lastActivity: Date.now() });

    return res.json({
      message: 'Inicio de sesión exitoso.',
      user: { _id: user._id, name: user.name, email: user.email, rol: user.rol }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Error del servidor.' });
  }
});

// UC-03: Solicitar recuperación de contraseña
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email es requerido.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Por seguridad, no revelar si el email existe
      return res.json({ 
        message: 'Si el email existe, recibirás instrucciones para resetear tu contraseña.' 
      });
    }

    // Generar token único
    const crypto = require('crypto');
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hora
    await user.save();

    // En producción, aquí se enviaría un email con el link:
    // http://localhost:5173/reset-password?token=${resetToken}
    
    console.log(`🔑 Token de recuperación para ${email}: ${resetToken}`);
    
    res.json({ 
      message: 'Si el email existe, recibirás instrucciones para resetear tu contraseña.',
      // SOLO PARA DESARROLLO - ELIMINAR EN PRODUCCIÓN
      devToken: resetToken 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

// UC-03: Resetear contraseña con token
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    
    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token y nueva contraseña son requeridos.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    const crypto = require('crypto');
    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: resetTokenHash,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Token inválido o expirado.' });
    }

    // Actualizar contraseña (se hasheará automáticamente por el pre-save hook)
    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    await user.save();

    res.json({ message: 'Contraseña actualizada correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error del servidor.' });
  }
});

//Buscar usuarios
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener usuarios", error });
  }
});

// Eliminar un usuario por ID 
router.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await User.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json({ message: "Usuario eliminado correctamente", id });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar usuario", error });
  }
});

module.exports = router;

