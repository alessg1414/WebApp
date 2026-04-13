import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function PublicacionCard({ publicacion, userData, onDelete }) {
  const navigate = useNavigate();
  const [likes, setLikes] = useState([]);
  const [comentarios, setComentarios] = useState([]);
  const [userLike, setUserLike] = useState(null);
  const [showComments, setShowComments] = useState(false);
  const [nuevoComentario, setNuevoComentario] = useState("");
  const [loadingComment, setLoadingComment] = useState(false);

  const userId = userData?.id || userData?._id;

  useEffect(() => {
    cargarLikes();
    cargarComentarios();
  }, [publicacion._id]);

  const cargarLikes = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/reacciones/publicacion/${publicacion._id}`);
      const likesData = response.data || [];
      setLikes(likesData);
      setUserLike(likesData.find((l) => l.idUsuario === userId) || null);
    } catch (error) {
      setLikes([]);
      setUserLike(null);
    }
  };

  const cargarComentarios = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/comentarios/publicacion/${publicacion._id}`);
      setComentarios(response.data || []);
    } catch (error) {
      setComentarios([]);
    }
  };

  const handleLike = async () => {
    try {
      if (userLike) {
        await axios.delete(`http://localhost:5000/api/reacciones/${userLike._id}`);
        setUserLike(null);
      } else {
        const response = await axios.post("http://localhost:5000/api/reacciones", {
          tipoReaccion: "like",
          idPublicacion: publicacion._id,
          idUsuario: userId,
        });
        setUserLike(response.data);
      }
      await cargarLikes();
    } catch (error) {
      console.error("Error al dar like:", error);
    }
  };

  const handleComentario = async (e) => {
    e.preventDefault();
    if (!nuevoComentario.trim()) return alert("El comentario no puede estar vacío");
    setLoadingComment(true);
    try {
      await axios.post("http://localhost:5000/api/comentarios", {
        texto: nuevoComentario,
        idAutor: userId,
        idPublicacion: publicacion._id,
      });
      setNuevoComentario("");
      await cargarComentarios();
    } catch (error) {
      alert("Error al enviar el comentario");
    } finally {
      setLoadingComment(false);
    }
  };

  const handleEliminarComentario = async (comentarioId) => {
    if (!window.confirm("¿Estás seguro de eliminar este comentario?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/comentarios/${comentarioId}`);
      await cargarComentarios();
    } catch (error) {
      console.error("Error al eliminar comentario:", error);
    }
  };

  const handleCompartir = () => {
    const url = `${window.location.origin}/publicacion/${publicacion._id}`;
    if (navigator.share) {
      navigator.share({ title: "Compartir publicación", text: publicacion.contenido?.substring(0, 100), url });
    } else {
      navigator.clipboard.writeText(url);
      alert("Enlace copiado al portapapeles");
    }
  };

  return (
    <>
      <div className="card bg-dark border-secondary mb-3">
        {publicacion.imagen && (
          <img src={publicacion.imagen} alt="Publicación" className="card-img-top pub-imagen" />
        )}
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div>
              <strong
                className="text-info"
                role="button"
                onClick={() => navigate(`/app/usuario/${publicacion.idAutor?._id}`)}
              >
                {publicacion.idAutor?.nombre || "Usuario"}
              </strong>
              <small className="text-muted ms-2">{new Date(publicacion.createdAt).toLocaleDateString()}</small>
            </div>
            <div>
              {publicacion.idAutor?._id === userId && onDelete && (
                <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(publicacion._id)} title="Eliminar">
                  <i className="fas fa-trash"></i>
                </button>
              )}
              {publicacion.idAutor?._id !== userId && (
                <button
                  className="btn btn-sm btn-outline-warning"
                  onClick={() => {
                    if (window.confirm("¿Reportar esta publicación?")) {
                      const motivo = prompt("Motivo del reporte:");
                      if (motivo) {
                        fetch("http://localhost:5000/api/reportes", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ idPublicacion: publicacion._id, idUsuario: userId, reporte: motivo }),
                        }).then(() => alert("Reporte enviado"));
                      }
                    }
                  }}
                  title="Reportar"
                >
                  <i className="fas fa-flag"></i>
                </button>
              )}
            </div>
          </div>

          <p className="card-text">{publicacion.contenido}</p>

          {/* Stats */}
          <div className="d-flex gap-3 text-muted small mb-2">
            {likes.length > 0 && <span><i className="fas fa-heart text-danger"></i> {likes.length}</span>}
            {comentarios.length > 0 && <span><i className="fas fa-comment text-info"></i> {comentarios.length}</span>}
          </div>

          {/* Action buttons */}
          <div className="d-flex gap-2 border-top border-secondary pt-2">
            <button className={`btn btn-sm ${userLike ? "btn-danger" : "btn-outline-danger"}`} onClick={handleLike}>
              <i className={userLike ? "fas fa-heart" : "far fa-heart"}></i> Me gusta
            </button>
            <button className="btn btn-sm btn-outline-info" onClick={() => setShowComments(!showComments)}>
              <i className="fas fa-comment"></i> Comentar
            </button>
            <button className="btn btn-sm btn-outline-secondary" onClick={handleCompartir}>
              <i className="fas fa-share"></i> Compartir
            </button>
          </div>
        </div>
      </div>

      {/* Comments modal */}
      {showComments && (
        <div className="comments-overlay" onClick={() => setShowComments(false)}>
          <div className="card bg-dark border-secondary" style={{ width: "500px", maxHeight: "80vh" }} onClick={(e) => e.stopPropagation()}>
            <div className="card-header bg-primary d-flex justify-content-between align-items-center">
              <h6 className="mb-0 text-white">Comentarios</h6>
              <button className="btn-close btn-close-white btn-sm" onClick={() => setShowComments(false)}></button>
            </div>
            <div className="card-body overflow-auto" style={{ maxHeight: "50vh" }}>
              {comentarios.length === 0 ? (
                <p className="text-muted text-center">Sin comentarios aún</p>
              ) : (
                comentarios.map((c) => (
                  <div key={c._id} className="border-bottom border-secondary pb-2 mb-2">
                    <div className="d-flex justify-content-between">
                      <strong className="small text-info">{c.idAutor?.name || "Usuario desconocido"}</strong>
                      {c.idAutor?._id === userId && (
                        <button className="btn btn-sm text-danger p-0" onClick={() => handleEliminarComentario(c._id)}>×</button>
                      )}
                    </div>
                    <p className="small mb-0">{c.texto}</p>
                  </div>
                ))
              )}
            </div>
            <div className="card-footer">
              <form onSubmit={handleComentario} className="input-group">
                <input
                  type="text"
                  value={nuevoComentario}
                  onChange={(e) => setNuevoComentario(e.target.value)}
                  placeholder="Escribe un comentario..."
                  className="form-control bg-secondary text-light border-0"
                />
                <button type="submit" disabled={loadingComment} className="btn btn-primary">
                  {loadingComment ? "..." : "Enviar"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
