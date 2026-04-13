import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function PantallaPrincipalComunidades() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const userId = user?._id || user?.id;

  const [comunidades, setComunidades] = useState([]);
  const [misComunidades, setMisComunidades] = useState([]);
  const [creadas, setCreadas] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarComunidades();
  }, []);

  const cargarComunidades = async () => {
    setLoading(true);
    try {
      const [allRes, miembrosRes] = await Promise.all([
        axios.get("http://localhost:5000/api/comunidades"),
        axios.get(`http://localhost:5000/api/miembros/usuario/${userId}`),
      ]);
      const all = allRes.data || [];
      const miembros = miembrosRes.data || [];
      const misComunidadIds = miembros.map((m) => m.idComunidad?._id || m.idComunidad);

      setComunidades(all);
      setMisComunidades(all.filter((c) => misComunidadIds.includes(c._id)));
      setCreadas(all.filter((c) => c.idCreador === userId || c.idCreador?._id === userId));
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const filtradas = comunidades.filter((c) =>
    c.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.descripcion?.toLowerCase().includes(busqueda.toLowerCase())
  );

  const ComunidadCard = ({ comunidad }) => (
    <div className="col-md-6 col-lg-4">
      <div className="card bg-dark border-secondary h-100 hoverable" role="button" onClick={() => navigate(`/app/comunidad/${comunidad._id}`)}>
        {comunidad.banner && <img src={comunidad.banner} alt="" className="card-img-top" style={{ height: "120px", objectFit: "cover" }} />}
        <div className="card-body">
          <h6 className="card-title text-light">{comunidad.nombre}</h6>
          <p className="card-text text-muted small text-truncate">{comunidad.descripcion}</p>
          <div className="d-flex gap-2">
            {comunidad.categoria && <span className="badge bg-primary">{comunidad.categoria}</span>}
            <span className="badge bg-secondary">{comunidad.visibilidad || "pública"}</span>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="text-light mb-0">Comunidades</h4>
        <button className="btn btn-primary" onClick={() => navigate("/app/comunidades/crear")}>
          <i className="fas fa-plus me-2"></i>Crear
        </button>
      </div>

      <div className="mb-4">
        <input
          className="form-control bg-secondary text-light border-0"
          placeholder="Buscar comunidades..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {/* My communities */}
      {misComunidades.length > 0 && (
        <>
          <h5 className="text-light mb-3">Mis comunidades</h5>
          <div className="row g-3 mb-4">
            {misComunidades.map((c) => <ComunidadCard key={c._id} comunidad={c} />)}
          </div>
        </>
      )}

      {/* Created by me */}
      {creadas.length > 0 && (
        <>
          <h5 className="text-light mb-3">Creadas por mí</h5>
          <div className="row g-3 mb-4">
            {creadas.map((c) => <ComunidadCard key={c._id} comunidad={c} />)}
          </div>
        </>
      )}

      {/* Discover */}
      <h5 className="text-light mb-3">Descubrir</h5>
      {filtradas.length === 0 ? (
        <div className="card bg-dark border-secondary text-center py-4">
          <div className="card-body"><p className="text-muted mb-0">No se encontraron comunidades</p></div>
        </div>
      ) : (
        <div className="row g-3">
          {filtradas.map((c) => <ComunidadCard key={c._id} comunidad={c} />)}
        </div>
      )}
    </div>
  );
}
