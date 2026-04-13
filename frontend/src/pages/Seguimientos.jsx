import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Seguimientos() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const userId = user?._id || user?.id;

  const [tab, setTab] = useState("seguidores");
  const [seguidores, setSeguidores] = useState([]);
  const [seguidos, setSeguidos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarSeguidores();
    cargarSeguidos();
  }, []);

  const cargarSeguidores = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/seguimientos/seguidores/${userId}`);
      setSeguidores(response.data || []);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const cargarSeguidos = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/seguimientos/seguidos/${userId}`);
      setSeguidos(response.data || []);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDejarDeSeguir = async (seguimientoId) => {
    if (!window.confirm("¿Dejar de seguir?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/seguimientos/${seguimientoId}`);
      await cargarSeguidos();
    } catch (error) {
      alert("Error");
    }
  };

  const handleSeguir = async (targetId) => {
    try {
      await axios.post("http://localhost:5000/api/seguimientos", {
        idSeguidor: userId,
        idSeguido: targetId,
      });
      await cargarSeguidores();
      await cargarSeguidos();
    } catch (error) {
      alert(error.response?.data?.message || "Error al seguir");
    }
  };

  return (
    <div>
      <h4 className="text-light mb-4">Seguimientos</h4>

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button className={`nav-link ${tab === "seguidores" ? "active" : ""}`} onClick={() => setTab("seguidores")}>
            Seguidores <span className="badge bg-secondary ms-1">{seguidores.length}</span>
          </button>
        </li>
        <li className="nav-item">
          <button className={`nav-link ${tab === "siguiendo" ? "active" : ""}`} onClick={() => setTab("siguiendo")}>
            Siguiendo <span className="badge bg-secondary ms-1">{seguidos.length}</span>
          </button>
        </li>
      </ul>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
      ) : tab === "seguidores" ? (
        seguidores.length === 0 ? (
          <div className="card bg-dark border-secondary text-center py-4">
            <div className="card-body"><p className="text-muted mb-0">Nadie te sigue aún</p></div>
          </div>
        ) : (
          seguidores.map((s) => {
            const seguidor = s.idSeguidor;
            const yaSigo = seguidos.some((seg) => seg.idSeguido?._id === seguidor?._id);
            return (
              <div key={s._id} className="card bg-dark border-secondary mb-2">
                <div className="card-body d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2" role="button" onClick={() => navigate(`/app/usuario/${seguidor?._id}`)}>
                    {seguidor?.fotoPerfil ? (
                      <img src={seguidor.fotoPerfil} alt="" className="rounded-circle avatar-sm" />
                    ) : (
                      <div className="rounded-circle bg-primary avatar-sm avatar-placeholder">{seguidor?.name?.charAt(0)}</div>
                    )}
                    <span className="text-light">{seguidor?.name || "Usuario"}</span>
                  </div>
                  {!yaSigo && seguidor?._id !== userId && (
                    <button className="btn btn-sm btn-outline-primary" onClick={() => handleSeguir(seguidor._id)}>
                      <i className="fas fa-heart me-1"></i>Seguir
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )
      ) : (
        seguidos.length === 0 ? (
          <div className="card bg-dark border-secondary text-center py-4">
            <div className="card-body"><p className="text-muted mb-0">No sigues a nadie aún</p></div>
          </div>
        ) : (
          seguidos.map((s) => {
            const seguido = s.idSeguido;
            return (
              <div key={s._id} className="card bg-dark border-secondary mb-2">
                <div className="card-body d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center gap-2" role="button" onClick={() => navigate(`/app/usuario/${seguido?._id}`)}>
                    {seguido?.fotoPerfil ? (
                      <img src={seguido.fotoPerfil} alt="" className="rounded-circle avatar-sm" />
                    ) : (
                      <div className="rounded-circle bg-primary avatar-sm avatar-placeholder">{seguido?.name?.charAt(0)}</div>
                    )}
                    <span className="text-light">{seguido?.name || "Usuario"}</span>
                  </div>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDejarDeSeguir(s._id)}>
                    Dejar de seguir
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
