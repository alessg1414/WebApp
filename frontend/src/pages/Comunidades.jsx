import React from "react";
import { useNavigate } from "react-router-dom";

export default function Comunidades() {
  const navigate = useNavigate();

  return (
    <div className="text-center py-5">
      <h3 className="text-light mb-4">Comunidades</h3>
      <p className="text-muted mb-4">Explora comunidades o crea la tuya propia</p>
      <div className="d-flex gap-3 justify-content-center">
        <button className="btn btn-primary btn-lg" onClick={() => navigate("/app/comunidades/explorar")}>
          <i className="fas fa-compass me-2"></i>Explorar
        </button>
        <button className="btn btn-outline-primary btn-lg" onClick={() => navigate("/app/comunidades/crear")}>
          <i className="fas fa-plus me-2"></i>Crear comunidad
        </button>
      </div>
    </div>
  );
}
