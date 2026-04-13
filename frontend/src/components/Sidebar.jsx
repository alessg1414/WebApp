import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const links = [
    { to: "/app/", icon: "fa-home", label: "Inicio", exact: true },
    { to: "/app/feed", icon: "fa-stream", label: "Feed" },
    { to: "/app/comunidades", icon: "fa-users", label: "Comunidades" },
    { to: "/app/amistades", icon: "fa-user-friends", label: "Amistades" },
    { to: "/app/seguimientos", icon: "fa-rss", label: "Seguimientos" },
    { to: "/app/seguidores", icon: "fa-user-plus", label: "Seguidores" },
    { to: "/app/seguidos", icon: "fa-user-check", label: "Seguidos" },
    { to: "/app/admin", icon: "fa-cog", label: "Admin Panel" },
  ];

  const isActive = (link) => {
    if (link.exact) {
      return location.pathname === "/app/" || location.pathname === "/app";
    }
    return location.pathname === link.to;
  };

  return (
    <div
      className="offcanvas offcanvas-start bg-dark text-light"
      tabIndex="-1"
      id="sidebarOffcanvas"
      aria-labelledby="sidebarLabel"
    >
      <div className="offcanvas-header border-bottom border-secondary">
        <h5 className="offcanvas-title" id="sidebarLabel">
          <i className="fas fa-compass me-2"></i>Menú
        </h5>
        <button type="button" className="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Cerrar"></button>
      </div>
      <div className="offcanvas-body d-flex flex-column p-0">
        <nav className="nav flex-column flex-grow-1">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`nav-link px-4 py-3 ${isActive(link) ? "active bg-primary text-white" : "text-light"}`}
              data-bs-dismiss="offcanvas"
            >
              <i className={`fas ${link.icon} me-3`}></i>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="border-top border-secondary p-3">
          <button
            className="btn btn-outline-danger w-100"
            onClick={() => {
              sessionStorage.clear();
              navigate("/login");
            }}
            data-bs-dismiss="offcanvas"
          >
            <i className="fas fa-sign-out-alt me-2"></i>
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  );
}
