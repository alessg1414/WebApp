import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import PublicacionCard from "../components/PublicacionCard";

export default function ComunidadDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const userId = user?._id || user?.id;

  const [comunidad, setComunidad] = useState(null);
  const [miembros, setMiembros] = useState([]);
  const [publicaciones, setPublicaciones] = useState([]);
  const [esMiembro, setEsMiembro] = useState(false);
  const [tab, setTab] = useState("publicaciones");
  const [loading, setLoading] = useState(true);
  const [contenido, setContenido] = useState("");
  const [showPostModal, setShowPostModal] = useState(false);

  useEffect(() => {
    cargarComunidad();
    cargarMiembros();
    cargarPublicaciones();
  }, [id]);

  const cargarComunidad = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/comunidades/${id}`);
      setComunidad(response.data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const cargarMiembros = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/miembros/comunidad/${id}`);
      const data = response.data || [];
      setMiembros(data);
      setEsMiembro(data.some((m) => m.idUsuario?._id === userId || m.idUsuario === userId));
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const cargarPublicaciones = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/publicaciones/comunidad/${id}`);
      setPublicaciones(response.data || []);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnirse = async () => {
    try {
      await axios.post("http://localhost:5000/api/miembros", {
        idUsuario: userId,
        idComunidad: id,
      });
      await cargarMiembros();
    } catch (error) {
      alert(error.response?.data?.message || "Error al unirse");
    }
  };

  const handleSalir = async () => {
    if (!window.confirm("¿Salir de la comunidad?")) return;
    try {
      const miembro = miembros.find((m) => m.idUsuario?._id === userId || m.idUsuario === userId);
      if (miembro) {
        await axios.delete(`http://localhost:5000/api/miembros/${miembro._id}`);
        await cargarMiembros();
      }
    } catch (error) {
      alert("Error al salir");
    }
  };

  const handleCrearPublicacion = async (e) => {
    e.preventDefault();
    if (!contenido.trim()) return;
    try {
      await axios.post("http://localhost:5000/api/publicaciones", {
        contenido,
        idAutor: userId,
        idComunidad: id,
      });
      setContenido("");
      setShowPostModal(false);
      await cargarPublicaciones();
    } catch (error) {
      alert("Error al publicar");
    }
  };

  if (!comunidad && !loading) return <div className="text-center text-muted py-5">Comunidad no encontrada</div>;

  return (
    <div>
      {/* Community header */}
      <div className="card bg-dark border-secondary mb-4">
        {comunidad?.banner && <img src={comunidad.banner} alt="Banner" className="card-img-top" style={{ maxHeight: "200px", objectFit: "cover" }} />}
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <h3 className="text-light">{comunidad?.nombre}</h3>
              <p className="text-muted">{comunidad?.descripcion}</p>
              <div className="d-flex gap-3 text-muted small">
                <span><i className="fas fa-users me-1"></i>{miembros.length} miembros</span>
                {comunidad?.categoria && <span className="badge bg-primary">{comunidad.categoria}</span>}
                {comunidad?.visibilidad && <span className="badge bg-secondary">{comunidad.visibilidad}</span>}
              </div>
            </div>
            <div>
              {esMiembro ? (
                <button className="btn btn-outline-danger" onClick={handleSalir}>Salir</button>
              ) : (
                <button className="btn btn-primary" onClick={handleUnirse}>Unirse</button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        {["publicaciones", "miembros", "información"].map((t) => (
          <li className="nav-item" key={t}>
            <button className={`nav-link ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          </li>
        ))}
      </ul>

      {/* Publicaciones tab */}
      {tab === "publicaciones" && (
        <>
          {esMiembro && (
            <button className="btn btn-primary mb-3" onClick={() => setShowPostModal(true)}>
              <i className="fas fa-plus me-2"></i>Nueva publicación
            </button>
          )}
          {loading ? (
            <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
          ) : publicaciones.length === 0 ? (
            <div className="card bg-dark border-secondary text-center py-4">
              <div className="card-body"><p className="text-muted mb-0">Sin publicaciones en esta comunidad</p></div>
            </div>
          ) : (
            publicaciones.map((pub) => (
              <PublicacionCard key={pub._id} publicacion={pub} userData={user} />
            ))
          )}
        </>
      )}

      {/* Miembros tab */}
      {tab === "miembros" && (
        miembros.length === 0 ? (
          <p className="text-muted">Sin miembros</p>
        ) : (
          miembros.map((m) => {
            const miembroUser = m.idUsuario;
            return (
              <div key={m._id} className="card bg-dark border-secondary mb-2">
                <div className="card-body d-flex align-items-center gap-2" role="button" onClick={() => navigate(`/app/usuario/${miembroUser?._id}`)}>
                  {miembroUser?.fotoPerfil ? (
                    <img src={miembroUser.fotoPerfil} alt="" className="rounded-circle avatar-sm" />
                  ) : (
                    <div className="rounded-circle bg-primary avatar-sm avatar-placeholder">{miembroUser?.name?.charAt(0)}</div>
                  )}
                  <div>
                    <span className="text-light">{miembroUser?.name || "Usuario"}</span>
                    {m.rol && <span className="badge bg-info ms-2">{m.rol}</span>}
                  </div>
                </div>
              </div>
            );
          })
        )
      )}

      {/* Info tab */}
      {tab === "información" && comunidad && (
        <div className="card bg-dark border-secondary">
          <div className="card-body">
            <h5 className="text-light">Información</h5>
            <p><strong>Nombre:</strong> {comunidad.nombre}</p>
            <p><strong>Descripción:</strong> {comunidad.descripcion}</p>
            {comunidad.categoria && <p><strong>Categoría:</strong> {comunidad.categoria}</p>}
            {comunidad.visibilidad && <p><strong>Visibilidad:</strong> {comunidad.visibilidad}</p>}
            {comunidad.reglas && (
              <>
                <h6 className="mt-3 text-light">Reglas</h6>
                <p className="text-muted">{comunidad.reglas}</p>
              </>
            )}
            {comunidad.tags?.length > 0 && (
              <div className="mt-2">
                {comunidad.tags.map((tag, i) => <span key={i} className="badge bg-secondary me-1">{tag}</span>)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Post modal */}
      {showPostModal && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.6)" }} onClick={() => setShowPostModal(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content bg-dark text-light border-secondary">
              <div className="modal-header border-secondary">
                <h5 className="modal-title">Nueva Publicación</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowPostModal(false)}></button>
              </div>
              <form onSubmit={handleCrearPublicacion}>
                <div className="modal-body">
                  <textarea className="form-control bg-secondary text-light border-0" rows="4" placeholder="¿Qué quieres compartir?" value={contenido} onChange={(e) => setContenido(e.target.value)} required />
                </div>
                <div className="modal-footer border-secondary">
                  <button type="button" className="btn btn-outline-light" onClick={() => setShowPostModal(false)}>Cancelar</button>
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
