import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function SearchResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const query = params.get("q") || "";
  const type = params.get("type") || "usuarios";
  const results = location.state?.results || [];

  return (
    <div>
      <h4 className="text-light mb-2">Resultados de búsqueda</h4>
      <p className="text-muted mb-4">
        Buscando "<span className="text-info">{query}</span>" en {type}
      </p>

      {results.length === 0 ? (
        <div className="card bg-dark border-secondary text-center py-5">
          <div className="card-body">
            <i className="fas fa-search fa-3x text-muted mb-3"></i>
            <p className="text-muted">No se encontraron resultados para "{query}"</p>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {type === "usuarios" &&
            results.map((user) => (
              <div className="col-md-6 col-lg-4" key={user._id}>
                <div className="card bg-dark border-secondary hoverable" role="button" onClick={() => navigate(`/app/usuario/${user._id}`)}>
                  <div className="card-body d-flex align-items-center gap-3">
                    {user.fotoPerfil ? (
                      <img src={user.fotoPerfil} alt={user.name} className="rounded-circle avatar-md" />
                    ) : (
                      <div className="rounded-circle bg-primary avatar-md avatar-placeholder">{user.name?.charAt(0)}</div>
                    )}
                    <div>
                      <h6 className="mb-0 text-light">{user.name}</h6>
                      <small className="text-muted">{user.email}</small>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          {type === "publicaciones" &&
            results.map((pub) => (
              <div className="col-12" key={pub._id}>
                <div className="card bg-dark border-secondary">
                  <div className="card-body">
                    <div className="d-flex justify-content-between mb-2">
                      <strong className="text-info" role="button" onClick={() => navigate(`/app/usuario/${pub.idAutor?._id}`)}>
                        {pub.idAutor?.nombre || "Usuario"}
                      </strong>
                      <small className="text-muted">{new Date(pub.createdAt).toLocaleDateString()}</small>
                    </div>
                    <p className="text-light">{pub.contenido}</p>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
