import React, { useState, useEffect } from "react";
import axios from "axios";
import PublicacionCard from "../components/PublicacionCard";
import FriendRecommendations from "../components/FriendRecommendations";

export default function Home() {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const userId = user?._id || user?.id;

  const [publicaciones, setPublicaciones] = useState([]);
  const [contenido, setContenido] = useState("");
  const [imagen, setImagen] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    cargarPublicaciones();
  }, []);

  const cargarPublicaciones = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/publicaciones/usuario/${userId}`);
      setPublicaciones(response.data || []);
    } catch (error) {
      console.error("Error al cargar publicaciones:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCrearPublicacion = async (e) => {
    e.preventDefault();
    if (!contenido.trim()) return alert("El contenido no puede estar vacío");
    try {
      await axios.post("http://localhost:5000/api/publicaciones", {
        contenido,
        imagen,
        idAutor: userId,
      });
      setContenido("");
      setImagen("");
      setShowModal(false);
      await cargarPublicaciones();
    } catch (error) {
      alert("Error al crear publicación");
    }
  };

  const handleEliminar = async (pubId) => {
    if (!window.confirm("¿Eliminar esta publicación?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/publicaciones/${pubId}`);
      await cargarPublicaciones();
    } catch (error) {
      alert("Error al eliminar publicación");
    }
  };

  return (
    <div className="row g-4">
      <div className="col-lg-8">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4 className="text-light mb-0">Mis Publicaciones</h4>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <i className="fas fa-plus me-2"></i>Nueva publicación
          </button>
        </div>

        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
        ) : publicaciones.length === 0 ? (
          <div className="card bg-dark border-secondary text-center py-5">
            <div className="card-body">
              <i className="fas fa-pen-to-square fa-3x text-muted mb-3"></i>
              <p className="text-muted">Aún no tienes publicaciones. ¡Crea la primera!</p>
            </div>
          </div>
        ) : (
          publicaciones.map((pub) => (
            <PublicacionCard key={pub._id} publicacion={pub} userData={user} onDelete={handleEliminar} />
          ))
        )}
      </div>

      <div className="col-lg-4">
        <FriendRecommendations userId={userId} limit={5} />
      </div>

      {/* Create Post Modal */}
      {showModal && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.6)" }} onClick={() => setShowModal(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content bg-dark text-light border-secondary">
              <div className="modal-header border-secondary">
                <h5 className="modal-title">Nueva Publicación</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleCrearPublicacion}>
                <div className="modal-body">
                  <div className="mb-3">
                    <textarea
                      className="form-control bg-secondary text-light border-0"
                      rows="4"
                      placeholder="¿Qué estás pensando?"
                      value={contenido}
                      onChange={(e) => setContenido(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">URL de imagen (opcional)</label>
                    <input
                      className="form-control bg-secondary text-light border-0"
                      placeholder="https://ejemplo.com/imagen.jpg"
                      value={imagen}
                      onChange={(e) => setImagen(e.target.value)}
                    />
                  </div>
                </div>
                <div className="modal-footer border-secondary">
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowModal(false)}>Cancelar</button>
                  <button type="submit" className="btn btn-primary">Publicar</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
