import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function UserProfileModal({ userId, isOpen, onClose }) {
  const navigate = useNavigate();
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [relationStatus, setRelationStatus] = useState(null);

  const currentUser = JSON.parse(sessionStorage.getItem("user") || "{}");
  const currentUserId = currentUser?._id || currentUser?.id;

  useEffect(() => {
    if (isOpen && userId) {
      fetchUserInfo();
      checkRelationStatus();
    }
  }, [isOpen, userId]);

  const fetchUserInfo = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`http://localhost:5000/api/usuarios/${userId}`);
      if (!response.ok) throw new Error("Error al cargar información del usuario");
      setUserInfo(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const checkRelationStatus = async () => {
    try {
      const amigosRes = await fetch(`http://localhost:5000/api/amistades/usuario/${currentUserId}`);
      const amigos = await amigosRes.json();
      if (amigos.some((a) => a.idUsuarioA?._id === userId || a.idUsuarioB?._id === userId)) {
        setRelationStatus("amigos");
        return;
      }
      const solicitudRes = await fetch(`http://localhost:5000/api/solicitudes/enviadas/${currentUserId}`);
      const solicitudes = await solicitudRes.json();
      if (solicitudes.some((s) => s.idUsuarioDestino?._id === userId && s.estado === "pendiente")) {
        setRelationStatus("solicitud-enviada");
        return;
      }
      const recibidasRes = await fetch(`http://localhost:5000/api/solicitudes/recibidas/${currentUserId}`);
      const recibidas = await recibidasRes.json();
      if (recibidas.find((s) => s.idSolicitante?._id === userId && s.estado === "pendiente")) {
        setRelationStatus("solicitud-recibida");
        return;
      }
      setRelationStatus("ninguno");
    } catch (err) {
      setRelationStatus("ninguno");
    }
  };

  const handleEnviarSolicitud = async () => {
    try {
      setActionLoading(true);
      const response = await fetch("http://localhost:5000/api/solicitudes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idSolicitante: currentUserId, idUsuarioDestino: userId }),
      });
      if (!response.ok) throw new Error("Error al enviar solicitud");
      setRelationStatus("solicitud-enviada");
      alert("Solicitud de amistad enviada");
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSeguir = async () => {
    try {
      setActionLoading(true);
      const response = await fetch("http://localhost:5000/api/seguimientos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idSeguidor: currentUserId, idSeguido: userId }),
      });
      if (!response.ok) throw new Error("Error al seguir usuario");
      alert("Ahora sigues a este usuario");
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.7)" }} onClick={onClose}>
      <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content bg-dark text-light border-secondary">
          <div className="modal-header border-secondary">
            <h5 className="modal-title">Perfil de usuario</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            {loading && <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>}
            {error && <div className="alert alert-danger">{error}</div>}
            {userInfo && (
              <>
                <div className="text-center mb-3">
                  {userInfo.avatar ? (
                    <img src={userInfo.avatar} alt={userInfo.nombre} className="rounded-circle avatar-xl mb-2" />
                  ) : (
                    <div className="rounded-circle bg-primary avatar-xl avatar-placeholder mx-auto mb-2" style={{ fontSize: "2.5rem" }}>
                      {userInfo.nombre?.charAt(0)?.toUpperCase()}
                    </div>
                  )}
                  <h4>{userInfo.nombre}</h4>
                  <p className="text-info">{userInfo.correoElectronico}</p>
                  {userInfo.biografia && <p className="text-muted">{userInfo.biografia}</p>}
                </div>

                <div className="row text-center mb-3">
                  <div className="col">
                    <h5 className="text-primary">{userInfo.seguidores?.length || 0}</h5>
                    <small className="text-muted">Seguidores</small>
                  </div>
                  <div className="col">
                    <h5 className="text-primary">{userInfo.seguidos?.length || 0}</h5>
                    <small className="text-muted">Seguidos</small>
                  </div>
                  <div className="col">
                    <h5 className="text-primary">{userInfo.publicaciones?.length || 0}</h5>
                    <small className="text-muted">Publicaciones</small>
                  </div>
                </div>

                <div className="d-grid gap-2">
                  {relationStatus === "amigos" && (
                    <button className="btn btn-secondary" disabled><i className="fas fa-check me-2"></i>Ya son amigos</button>
                  )}
                  {relationStatus === "solicitud-enviada" && (
                    <button className="btn btn-secondary" disabled><i className="fas fa-clock me-2"></i>Solicitud enviada</button>
                  )}
                  {relationStatus === "solicitud-recibida" && (
                    <button className="btn btn-success"><i className="fas fa-user-check me-2"></i>Aceptar solicitud</button>
                  )}
                  {relationStatus === "ninguno" && (
                    <button className="btn btn-primary" onClick={handleEnviarSolicitud} disabled={actionLoading}>
                      <i className="fas fa-user-plus me-2"></i>{actionLoading ? "Enviando..." : "Agregar amigo"}
                    </button>
                  )}
                  <button className="btn btn-outline-danger" onClick={handleSeguir} disabled={actionLoading}>
                    <i className="fas fa-heart me-2"></i>Seguir
                  </button>
                  <button className="btn btn-outline-info" onClick={() => { navigate(`/app/usuario/${userId}`); onClose(); }}>
                    <i className="fas fa-eye me-2"></i>Ver perfil completo
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
