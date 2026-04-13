import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Amistades() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const userId = user?._id || user?.id;

  const [tab, setTab] = useState("solicitudes");
  const [solicitudes, setSolicitudes] = useState([]);
  const [amigos, setAmigos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarSolicitudes();
    cargarAmigos();
  }, []);

  const cargarSolicitudes = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/solicitudes/recibidas/${userId}`);
      setSolicitudes((response.data || []).filter((s) => s.estado === "pendiente"));
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const cargarAmigos = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/amistades/usuario/${userId}`);
      setAmigos(response.data || []);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAceptar = async (solicitudId) => {
    try {
      await axios.put(`http://localhost:5000/api/solicitudes/${solicitudId}`, { estado: "aceptada" });
      await cargarSolicitudes();
      await cargarAmigos();
    } catch (error) {
      alert("Error al aceptar solicitud");
    }
  };

  const handleRechazar = async (solicitudId) => {
    try {
      await axios.put(`http://localhost:5000/api/solicitudes/${solicitudId}`, { estado: "rechazada" });
      await cargarSolicitudes();
    } catch (error) {
      alert("Error al rechazar solicitud");
    }
  };

  const handleEliminarAmigo = async (amistadId) => {
    if (!window.confirm("¿Eliminar esta amistad?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/amistades/${amistadId}`);
      await cargarAmigos();
    } catch (error) {
      alert("Error al eliminar amigo");
    }
  };

  const handleBuscar = async () => {
    if (!busqueda.trim()) return;
    try {
      const response = await axios.get(`http://localhost:5000/api/usuarios/buscar/${busqueda}`);
      setResultados(response.data || []);
    } catch (error) {
      console.error("Error buscando:", error);
    }
  };

  const handleEnviarSolicitud = async (targetId) => {
    try {
      await axios.post("http://localhost:5000/api/solicitudes", {
        idSolicitante: userId,
        idUsuarioDestino: targetId,
      });
      alert("Solicitud enviada");
    } catch (error) {
      alert(error.response?.data?.message || "Error al enviar solicitud");
    }
  };

  const getAmigo = (amistad) => {
    return amistad.idUsuarioA?._id === userId ? amistad.idUsuarioB : amistad.idUsuarioA;
  };

  return (
    <div>
      <h4 className="text-light mb-4">Amistades</h4>

      {/* Search */}
      <div className="input-group mb-4">
        <input
          className="form-control bg-secondary text-light border-0"
          placeholder="Buscar usuarios..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleBuscar()}
        />
        <button className="btn btn-primary" onClick={handleBuscar}>
          <i className="fas fa-search"></i>
        </button>
      </div>

      {resultados.length > 0 && (
        <div className="card bg-dark border-secondary mb-4">
          <div className="card-header bg-primary"><h6 className="mb-0 text-white">Resultados de búsqueda</h6></div>
          <div className="list-group list-group-flush">
            {resultados.map((u) => (
              <div key={u._id} className="list-group-item bg-dark text-light border-secondary d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2" role="button" onClick={() => navigate(`/app/usuario/${u._id}`)}>
                  {u.fotoPerfil ? (
                    <img src={u.fotoPerfil} alt={u.name} className="rounded-circle avatar-sm" />
                  ) : (
                    <div className="rounded-circle bg-primary avatar-sm avatar-placeholder">{u.name?.charAt(0)}</div>
                  )}
                  <span>{u.name}</span>
                </div>
                {u._id !== userId && (
                  <button className="btn btn-sm btn-outline-primary" onClick={() => handleEnviarSolicitud(u._id)}>
                    <i className="fas fa-user-plus"></i>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button className={`nav-link ${tab === "solicitudes" ? "active" : ""}`} onClick={() => setTab("solicitudes")}>
            Solicitudes {solicitudes.length > 0 && <span className="badge bg-danger ms-1">{solicitudes.length}</span>}
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${tab === "amigos" ? "active" : ""}`} onClick={() => setTab("amigos")}>
            Amigos <span className="badge bg-secondary ms-1">{amigos.length}</span>
          </button>
        </li>
      </ul>

      {/* Solicitudes tab */}
      {tab === "solicitudes" && (
        solicitudes.length === 0 ? (
          <div className="card bg-dark border-secondary text-center py-4">
            <div className="card-body"><p className="text-muted mb-0">No tienes solicitudes pendientes</p></div>
          </div>
        ) : (
          solicitudes.map((s) => (
            <div key={s._id} className="card bg-dark border-secondary mb-2">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2" role="button" onClick={() => navigate(`/app/usuario/${s.idSolicitante?._id}`)}>
                  {s.idSolicitante?.fotoPerfil ? (
                    <img src={s.idSolicitante.fotoPerfil} alt="" className="rounded-circle avatar-sm" />
                  ) : (
                    <div className="rounded-circle bg-primary avatar-sm avatar-placeholder">{s.idSolicitante?.name?.charAt(0)}</div>
                  )}
                  <span className="text-light">{s.idSolicitante?.name || "Usuario"}</span>
                </div>
                <div className="d-flex gap-2">
                  <button className="btn btn-sm btn-success" onClick={() => handleAceptar(s._id)}>Aceptar</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleRechazar(s._id)}>Rechazar</button>
                </div>
              </div>
            </div>
          ))
        )
      )}

      {/* Amigos tab */}
      {tab === "amigos" && (
        loading ? (
          <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
        ) : amigos.length === 0 ? (
          <div className="card bg-dark border-secondary text-center py-4">
            <div className="card-body"><p className="text-muted mb-0">Aún no tienes amigos</p></div>
          </div>
        ) : (
          amigos.map((a) => {
            const amigo = getAmigo(a);
            return (
              <div key={a._id} className="card bg-dark border-secondary mb-2">
                <div className="card-body d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2" role="button" onClick={() => navigate(`/app/usuario/${amigo?._id}`)}>
                    {amigo?.fotoPerfil ? (
                      <img src={amigo.fotoPerfil} alt="" className="rounded-circle avatar-sm" />
                    ) : (
                      <div className="rounded-circle bg-primary avatar-sm avatar-placeholder">{amigo?.name?.charAt(0)}</div>
                    )}
                    <span className="text-light">{amigo?.name || "Usuario"}</span>
                  </div>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleEliminarAmigo(a._id)}>
                    <i className="fas fa-user-minus"></i>
                  </button>
                </div>
              </div>
            );
          })
        )
      )}
    </div>
  );
}
