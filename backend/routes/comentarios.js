const express = require("express");
const router = express.Router();
const Comentario = require("../models/comentario");
const Publicacion = require("../models/publicacion");
const Notificacion = require("../models/notificacion");
const User = require("../models/user");

// GET - comentarios de una publicación
router.get("/publicacion/:idPublicacion", async (req, res) => {
  try {
    const comentarios = await Comentario.find({ idPublicacion: req.params.idPublicacion })
      .populate("idAutor", "name email");

    res.json(comentarios);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

// POST - crear comentario
router.post("/", async (req, res) => {
  try {
    const { texto, idAutor, idPublicacion } = req.body;

    const nuevoComentario = await Comentario.create({
      texto,
      idAutor,
      idPublicacion,
    });

    // Autor del comentario
    const actor = await User.findById(idAutor).select("name email");

    // Buscar autor de la publicación
    const pub = await Publicacion.findById(idPublicacion).populate("idAutor");

    if (pub && pub.idAutor && pub.idAutor._id.toString() !== idAutor) {

      const notif = await Notificacion.create({
        texto: `${actor.name} comentó tu publicación: ${texto}`,
        tipo: "comment",
        idUsuarioDestino: pub.idAutor._id,
        idSender: actor._id,
        idPublicacion,
        idComentario: nuevoComentario._id,
        urlDestino: `/app/publicacion/${idPublicacion}`,
      });

      const io = req.app.get("io");
      const userSockets = req.app.get("userSockets");
      const socketId = userSockets.get(pub.idAutor._id.toString());

      if (socketId) {
        io.to(socketId).emit("nuevaNotificacion", notif);
      }
    }

    res.status(201).json(nuevoComentario);
  } catch (err) {
    console.error("❌ Error al crear comentario:", err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

// DELETE - eliminar comentario
router.delete("/:idComentario", async (req, res) => {
  try {
    await Comentario.findByIdAndDelete(req.params.idComentario);
    res.json({ message: "Comentario eliminado" });
  } catch (err) {
    console.error("❌ Error al eliminar comentario:", err);
    res.status(500).json({ message: "Error del servidor" });
  }
});

module.exports = router;
