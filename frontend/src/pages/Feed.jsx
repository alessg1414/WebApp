import React, { useState, useEffect } from "react";
import axios from "axios";
import PublicacionCard from "../components/PublicacionCard";

export default function Feed() {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const userId = user?._id || user?.id;

  const [publicaciones, setPublicaciones] = useState([]);
  const [filtro, setFiltro] = useState("todos");
  const [loading, setLoading] = useState(true);
  const [amistadIds, setAmistadIds] = useState([]);
  const [seguimientoIds, setSeguimientoIds] = useState([]);

  useEffect(() => {
    cargarRelaciones();
  }, []);

  useEffect(() => {
    cargarPublicaciones();
  }, [filtro, amistadIds, seguimientoIds]);

  const cargarRelaciones = async () => {
    try {
      const [amigosRes, seguimientosRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/amistades/usuario/${userId}`),
        axios.get(`http://localhost:5000/api/seguimientos/seguidos/${userId}`),
      ]);
      const amigoIds = (amigosRes.data || []).map((a) =>
        a.idUsuarioA?._id === userId ? a.idUsuarioB?._id : a.idUsuarioA?._id
      );
      const segIds = (seguimientosRes.data || []).map((s) => s.idSeguido?._id || s.idSeguido);
      setAmistadIds(amigoIds);
      setSeguimientoIds(segIds);
    } catch (error) {
      console.error("Error cargando relaciones:", error);
    }
  };

  const cargarPublicaciones = async () => {
    setLoading(true);
    try {
      const response = await axios.get("http://localhost:5000/api/publicaciones");
      let pubs = response.data || [];
      if (filtro === "amigos") {
        pubs = pubs.filter((p) => amistadIds.includes(p.idAutor?._id));
      } else if (filtro === "siguiendo") {
        pubs = pubs.filter((p) => seguimientoIds.includes(p.idAutor?._id));
      }
      setPublicaciones(pubs);
    } catch (error) {
      console.error("Error al cargar feed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="text-light mb-0">Feed</h4>
        <ul className="nav nav-pills">
          {["todos", "amigos", "siguiendo"].map((f) => (
            <li className="nav-item" key={f}>
              <button className={`nav-link ${filtro === f ? "active" : ""}`} onClick={() => setFiltro(f)}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
      ) : publicaciones.length === 0 ? (
        <div className="card bg-dark border-secondary text-center py-5">
          <div className="card-body">
            <i className="fas fa-newspaper fa-3x text-muted mb-3"></i>
            <p className="text-muted">No hay publicaciones para mostrar</p>
          </div>
        </div>
      ) : (
        <div className="row">
          <div className="col-lg-8 mx-auto">
            {publicaciones.map((pub) => (
              <PublicacionCard key={pub._id} publicacion={pub} userData={user} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
