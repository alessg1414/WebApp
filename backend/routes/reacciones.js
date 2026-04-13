const express = require("express");
const router = express.Router();
const Reaccion = require("../models/reaccion");
const Publicacion = require("../models/publicacion");
const Notificacion = require("../models/notificacion");
const User = require("../models/user");

// GET - obtener likes de una publicación
router.get("/publicacion/:idPublicacion", async (req, res) => {
  try {
    const likes = await Reaccion.find({ idPublicacion: req.params.idPublicacion });
    res.json(likes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

// POST - crear reacción (like)
router.post("/", async (req, res) => {
  try {
    const { tipoReaccion, idUsuario, idPublicacion } = req.body;

    // Previene duplicados
    const existente = await Reaccion.findOne({ idUsuario, idPublicacion });
    if (existente) return res.status(200).json(existente);

    // Crear reacción
    const nueva = await Reaccion.create({ tipoReaccion, idUsuario, idPublicacion });

    // Datos del usuario que da like
    const actor = await User.findById(idUsuario).select("name email");

    // Buscar autor de la publicación
    const pub = await Publicacion.findById(idPublicacion).populate("idAutor");

    if (pub && pub.idAutor && pub.idAutor._id.toString() !== idUsuario) {

      // Crear notificación con el nombre correcto
      const notif = await Notificacion.create({
        texto: `${actor.name} le dio like a tu publicación`,
        tipo: "like",
        idUsuarioDestino: pub.idAutor._id,
        idSender: actor._id,
        idPublicacion,
        urlDestino: `/app/publicacion/${idPublicacion}`,
      });

      const io = req.app.get("io");
      const userSockets = req.app.get("userSockets");
      const socketId = userSockets.get(pub.idAutor._id.toString());

      if (socketId) {
        io.to(socketId).emit("nuevaNotificacion", notif);
      }
    }

    res.status(201).json(nueva);
  } catch (err) {
    console.error("❌ Error LIKE:", err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

// DELETE - quitar like
router.delete("/:id", async (req, res) => {
  try {
    await Reaccion.findByIdAndDelete(req.params.id);
    res.json({ message: "Reacción eliminada" });
  } catch (err) {
    console.error("❌ Error al eliminar reacción:", err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

module.exports = router;
