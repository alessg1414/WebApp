import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import PublicacionCard from "../components/PublicacionCard";

export default function UserProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = JSON.parse(sessionStorage.getItem("user") || "{}");
  const currentUserId = currentUser?._id || currentUser?.id;

  const [perfil, setPerfil] = useState(null);
  const [publicaciones, setPublicaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [relationStatus, setRelationStatus] = useState("ninguno");
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (id === currentUserId) {
      navigate("/app/perfil");
      return;
    }
    cargarPerfil();
    cargarPublicaciones();
    checkRelation();
  }, [id]);

  const cargarPerfil = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/usuarios/${id}`);
      setPerfil(response.data);
    } catch (error) {
      console.error("Error cargando perfil:", error);
    }
  };

  const cargarPublicaciones = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/publicaciones/usuario/${id}`);
      setPublicaciones(response.data || []);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const checkRelation = async () => {
    try {
      const amigosRes = await fetch(`http://localhost:5000/api/amistades/usuario/${currentUserId}`);
      const amigos = await amigosRes.json();
      if (amigos.some((a) => a.idUsuarioA?._id === id || a.idUsuarioB?._id === id)) {
        setRelationStatus("amigos");
        return;
      }
      const solicitudRes = await fetch(`http://localhost:5000/api/solicitudes/enviadas/${currentUserId}`);
      const solicitudes = await solicitudRes.json();
      if (solicitudes.some((s) => s.idUsuarioDestino?._id === id && s.estado === "pendiente")) {
        setRelationStatus("solicitud-enviada");
        return;
      }
      setRelationStatus("ninguno");
    } catch {
      setRelationStatus("ninguno");
    }
  };

  const handleAgregar = async () => {
    setActionLoading(true);
    try {
      await fetch("http://localhost:5000/api/solicitudes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idSolicitante: currentUserId, idUsuarioDestino: id }),
      });
      setRelationStatus("solicitud-enviada");
    } catch (err) {
      alert("Error al enviar solicitud");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSeguir = async () => {
    setActionLoading(true);
    try {
      await fetch("http://localhost:5000/api/seguimientos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idSeguidor: currentUserId, idSeguido: id }),
      });
      alert("Ahora sigues a este usuario");
    } catch (err) {
      alert("Error al seguir");
    } finally {
      setActionLoading(false);
    }
  };

  if (!perfil && !loading) return <div className="text-center text-muted py-5">Usuario no encontrado</div>;

  return (
    <div>
      <div className="card bg-dark border-secondary mb-4">
        <div className="card-body text-center">
          {perfil?.fotoPerfil ? (
            <img src={perfil.fotoPerfil} alt="Profile" className="rounded-circle avatar-xl mb-3" />
          ) : (
            <div className="rounded-circle bg-primary avatar-xl avatar-placeholder mx-auto mb-3" style={{ fontSize: "2.5rem" }}>
              {perfil?.name?.charAt(0)?.toUpperCase() || "?"}
            </div>
          )}
          <h3 className="text-light">{perfil?.name}</h3>
          <p className="text-info">{perfil?.email}</p>
          {perfil?.biografia && <p className="text-muted">{perfil.biografia}</p>}

          <div className="row mt-3 mb-3">
            <div className="col">
              <h5 className="text-primary">{perfil?.seguidores?.length || 0}</h5>
              <small className="text-muted">Seguidores</small>
            </div>
            <div className="col">
              <h5 className="text-primary">{perfil?.seguidos?.length || 0}</h5>
              <small className="text-muted">Seguidos</small>
            </div>
          </div>

          <div className="d-flex gap-2 justify-content-center">
            {relationStatus === "amigos" && <button className="btn btn-secondary" disabled><i className="fas fa-check me-1"></i>Amigos</button>}
            {relationStatus === "solicitud-enviada" && <button className="btn btn-secondary" disabled><i className="fas fa-clock me-1"></i>Solicitud enviada</button>}
            {relationStatus === "ninguno" && (
              <button className="btn btn-primary" onClick={handleAgregar} disabled={actionLoading}>
                <i className="fas fa-user-plus me-1"></i>Agregar amigo
              </button>
            )}
            <button className="btn btn-outline-danger" onClick={handleSeguir} disabled={actionLoading}>
              <i className="fas fa-heart me-1"></i>Seguir
            </button>
          </div>
        </div>
      </div>

      <h5 className="text-light mb-3">Publicaciones</h5>
      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
      ) : publicaciones.length === 0 ? (
        <div className="card bg-dark border-secondary text-center py-4">
          <div className="card-body"><p className="text-muted mb-0">Sin publicaciones</p></div>
        </div>
      ) : (
        publicaciones.map((pub) => (
          <PublicacionCard key={pub._id} publicacion={pub} userData={currentUser} />
        ))
      )}
    </div>
  );
}
