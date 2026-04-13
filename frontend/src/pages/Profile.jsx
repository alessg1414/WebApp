import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PublicacionCard from "../components/PublicacionCard";

export default function Profile() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const userId = user?._id || user?.id;

  const [perfil, setPerfil] = useState(null);
  const [publicaciones, setPublicaciones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarPerfil();
    cargarPublicaciones();
  }, []);

  const cargarPerfil = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/usuarios/${userId}`);
      setPerfil(response.data);
    } catch (error) {
      console.error("Error cargando perfil:", error);
    }
  };

  const cargarPublicaciones = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/publicaciones/usuario/${userId}`);
      setPublicaciones(response.data || []);
    } catch (error) {
      console.error("Error cargando publicaciones:", error);
    } finally {
      setLoading(false);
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
    <div>
      {/* Profile header */}
      <div className="card bg-dark border-secondary mb-4">
        <div className="card-body text-center">
          {perfil?.fotoPerfil ? (
            <img src={perfil.fotoPerfil} alt="Profile" className="rounded-circle avatar-xl mb-3" />
          ) : (
            <div className="rounded-circle bg-primary avatar-xl avatar-placeholder mx-auto mb-3" style={{ fontSize: "2.5rem" }}>
              {perfil?.name?.charAt(0)?.toUpperCase() || user?.name?.charAt(0)?.toUpperCase() || "?"}
            </div>
          )}
          <h3 className="text-light">{perfil?.name || user?.name}</h3>
          <p className="text-info">{perfil?.email || user?.email}</p>
          {perfil?.biografia && <p className="text-muted">{perfil.biografia}</p>}
          {perfil?.ubicacion && <p className="text-muted"><i className="fas fa-map-marker-alt me-1"></i>{perfil.ubicacion}</p>}

          <div className="row mt-3">
            <div className="col" role="button" onClick={() => navigate("/app/seguidores")}>
              <h5 className="text-primary">{perfil?.seguidores?.length || 0}</h5>
              <small className="text-muted">Seguidores</small>
            </div>
            <div className="col" role="button" onClick={() => navigate("/app/seguidos")}>
              <h5 className="text-primary">{perfil?.seguidos?.length || 0}</h5>
              <small className="text-muted">Seguidos</small>
            </div>
            <div className="col" role="button" onClick={() => navigate("/app/amistades")}>
              <h5 className="text-primary">{perfil?.amigos?.length || 0}</h5>
              <small className="text-muted">Amigos</small>
            </div>
          </div>
        </div>
      </div>

      {/* Publications */}
      <h5 className="text-light mb-3">Publicaciones</h5>
      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
      ) : publicaciones.length === 0 ? (
        <div className="card bg-dark border-secondary text-center py-4">
          <div className="card-body">
            <p className="text-muted mb-0">Sin publicaciones aún</p>
          </div>
        </div>
      ) : (
        publicaciones.map((pub) => (
          <PublicacionCard key={pub._id} publicacion={pub} userData={user} onDelete={handleEliminar} />
        ))
      )}
    </div>
  );
}
