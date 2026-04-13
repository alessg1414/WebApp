const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  fotoPerfil: { type: String, default: '' },
  biografia: { type: String, default: '', maxlength: 500 },
  ubicacion: { type: String, default: '', maxlength: 100 },
  fechaRegistro: { type: Date, default: Date.now },
  rol: { type: String, default: 'usuario', enum: ['usuario', 'admin', 'moderador'] },
  estado: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true },
  // privacidad: control de visibilidad de perfil, publicaciones y lista de amigos
  privacySettings: {
    profile: { type: String, enum: ['public', 'friends', 'private'], default: 'public' },
    posts: { type: String, enum: ['public', 'friends', 'private'], default: 'friends' },
    friends: { type: String, enum: ['public', 'friends', 'private'], default: 'friends' }
  },
  // lista de usuarios bloqueados
  blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  // Seg-03: Control de intentos de login fallidos
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date },
  // Recuperación de contraseña
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  // Seg-02: Control de sesión
  lastActivity: { type: Date, default: Date.now },
  sessionToken: { type: String },
  idPublicacion: { type: mongoose.Schema.Types.ObjectId, ref: 'Publicacion', default: null },
  idReportes: { type: mongoose.Schema.Types.ObjectId, ref: 'Reporte', default: null }
}, { timestamps: true });

// Hash de contraseña antes de guardar
userSchema.pre('save', async function(next){
  if(!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) { next(err); }
});

// Método para comparar contraseña
userSchema.methods.comparePassword = function(candidate){
  return bcrypt.compare(candidate, this.password);
};

// Seg-03: Verificar si la cuenta está bloqueada
userSchema.methods.isLocked = function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
};

// Seg-03: Incrementar intentos fallidos
userSchema.methods.incLoginAttempts = function() {
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { failedLoginAttempts: 1 },
      $unset: { lockUntil: 1 }
    });
  }
  
  const updates = { $inc: { failedLoginAttempts: 1 } };
  const maxAttempts = 5;
  const lockTime = 15 * 60 * 1000; // 15 minutos
  
  if (this.failedLoginAttempts + 1 >= maxAttempts && !this.isLocked()) {
    updates.$set = { lockUntil: Date.now() + lockTime };
  }
  
  return this.updateOne(updates);
};

// Resetear intentos fallidos tras login exitoso
userSchema.methods.resetLoginAttempts = function() {
  return this.updateOne({
    $set: { failedLoginAttempts: 0 },
    $unset: { lockUntil: 1 }
  });
};

// Seg-02: Verificar si la sesión está activa (30 min)
userSchema.methods.isSessionActive = function() {
  if (!this.lastActivity) return false;
  const sessionTimeout = 30 * 60 * 1000; // 30 minutos
  return (Date.now() - this.lastActivity.getTime()) < sessionTimeout;
};

module.exports = mongoose.model('User', userSchema);
