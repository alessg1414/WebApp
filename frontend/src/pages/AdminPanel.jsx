import React, { useState, useEffect } from "react";
import axios from "axios";

export default function AdminPanel() {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const [tab, setTab] = useState("usuarios");
  const [usuarios, setUsuarios] = useState([]);
  const [publicaciones, setPublicaciones] = useState([]);
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarDatos();
  }, [tab]);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      if (tab === "usuarios") {
        const res = await axios.get("http://localhost:5000/api/usuarios");
        setUsuarios(res.data || []);
      } else if (tab === "publicaciones") {
        const res = await axios.get("http://localhost:5000/api/publicaciones");
        setPublicaciones(res.data || []);
      } else if (tab === "reportes") {
        const res = await axios.get("http://localhost:5000/api/reportes");
        setReportes(res.data || []);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSuspend = async (userId) => {
    if (!window.confirm("¿Suspender este usuario?")) return;
    try {
      await axios.patch(`http://localhost:5000/api/usuarios/${userId}/deactivate`);
      await cargarDatos();
    } catch (error) {
      alert("Error");
    }
  };

  const handleReactivate = async (userId) => {
    try {
      await axios.patch(`http://localhost:5000/api/usuarios/${userId}/reactivate`);
      await cargarDatos();
    } catch (error) {
      alert("Error");
    }
  };

  const handleDeletePost = async (pubId) => {
    if (!window.confirm("¿Eliminar esta publicación?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/publicaciones/${pubId}`);
      await cargarDatos();
    } catch (error) {
      alert("Error");
    }
  };

  const handleResolve = async (reporteId) => {
    try {
      await axios.put(`http://localhost:5000/api/reportes/${reporteId}`, { estado: "resuelto" });
      await cargarDatos();
    } catch (error) {
      alert("Error");
    }
  };

  return (
    <div>
      <h4 className="text-light mb-4"><i className="fas fa-shield-alt me-2"></i>Panel de Administración</h4>

      <ul className="nav nav-tabs mb-4">
        {["usuarios", "publicaciones", "reportes"].map((t) => (
          <li className="nav-item" key={t}>
            <button className={`nav-link ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          </li>
        ))}
      </ul>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
      ) : (
        <>
          {/* Users table */}
          {tab === "usuarios" && (
            <div className="table-responsive">
              <table className="table table-dark table-striped table-hover">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Email</th>
                    <th>Estado</th>
                    <th>Rol</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => (
                    <tr key={u._id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge ${u.activo === false ? "bg-danger" : "bg-success"}`}>
                          {u.activo === false ? "Suspendido" : "Activo"}
                        </span>
                      </td>
                      <td><span className="badge bg-secondary">{u.rol || "usuario"}</span></td>
                      <td>
                        {u.activo === false ? (
                          <button className="btn btn-sm btn-success" onClick={() => handleReactivate(u._id)}>Reactivar</button>
                        ) : (
                          <button className="btn btn-sm btn-warning" onClick={() => handleSuspend(u._id)}>Suspender</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Posts table */}
          {tab === "publicaciones" && (
            <div className="table-responsive">
              <table className="table table-dark table-striped table-hover">
                <thead>
                  <tr>
                    <th>Autor</th>
                    <th>Contenido</th>
                    <th>Fecha</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {publicaciones.map((p) => (
                    <tr key={p._id}>
                      <td>{p.idAutor?.nombre || p.idAutor?.name || "—"}</td>
                      <td className="text-truncate" style={{ maxWidth: "300px" }}>{p.contenido}</td>
                      <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDeletePost(p._id)}>
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Reports table */}
          {tab === "reportes" && (
            <div className="table-responsive">
              <table className="table table-dark table-striped table-hover">
                <thead>
                  <tr>
                    <th>Reportado por</th>
                    <th>Motivo</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {reportes.map((r) => (
                    <tr key={r._id}>
                      <td>{r.reportingUsername || r.idUsuario?.name || "—"}</td>
                      <td>{r.reporte || r.reason || "—"}</td>
                      <td>
                        <span className={`badge ${r.estado === "resuelto" ? "bg-success" : "bg-warning"}`}>
                          {r.estado || "pendiente"}
                        </span>
                      </td>
                      <td>
                        {r.estado !== "resuelto" && (
                          <button className="btn btn-sm btn-success" onClick={() => handleResolve(r._id)}>Resolver</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
