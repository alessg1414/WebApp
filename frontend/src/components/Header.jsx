import React, { useEffect, useState, useRef } from "react";
import SearchBar from "./SearchBar";
import { Link, useLocation } from "react-router-dom";
import useSocket from "../js/useSocket";

export default function Header({ userData, onOpenSettings }) {
  const location = useLocation();
  const [openNotifications, setOpenNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useRef(null);

  const userId = userData?.id || userData?._id;

  useSocket(userId, (notif) => {
    setNotifications((prev) => [notif, ...prev]);
  });

  useEffect(() => {
    if (!userId) return;
    const cargar = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/notificaciones/${userId}`);
        const data = await res.json();
        setNotifications(data);
      } catch (err) {
        console.error("Error cargando notificaciones:", err);
      }
    };
    cargar();
  }, [userId]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setOpenNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (path) => {
    if (path === "/app/" || path === "/app") {
      return location.pathname === "/app/" || location.pathname === "/app";
    }
    return location.pathname.includes(path);
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary fixed-top shadow">
      <div className="container-fluid">
        <button
          className="btn btn-outline-light me-2 d-lg-none"
          type="button"
          data-bs-toggle="offcanvas"
          data-bs-target="#sidebarOffcanvas"
          aria-label="Abrir menÃº"
        >
          <i className="fas fa-bars"></i>
        </button>

        <Link to="/app/" className="navbar-brand d-flex align-items-center">
          <img src="/logo-solo.png" alt="Tribus Logo" height="36" className="me-2" />
          <span className="fw-bold">TRIBUS</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#headerNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="headerNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link to="/app/" className={`nav-link ${isActive("/app/") ? "active" : ""}`}>
                <i className="fas fa-home me-1"></i> Inicio
              </Link>
            </li>
            <li className="nav-item">
              <Link to="/app/feed" className={`nav-link ${isActive("/app/feed") ? "active" : ""}`}>
                <i className="fas fa-stream me-1"></i> Feed
              </Link>
            </li>
            <li className="nav-item">
              <Link to="/app/comunidades" className={`nav-link ${isActive("/app/comunidades") ? "active" : ""}`}>
                <i className="fas fa-users me-1"></i> Comunidades
              </Link>
            </li>
            <li className="nav-item">
              <Link to="/app/amistades" className={`nav-link ${isActive("/app/amistades") ? "active" : ""}`}>
                <i className="fas fa-user-friends me-1"></i> Amistades
              </Link>
            </li>
          </ul>

          <SearchBar />

          <div className="d-flex align-items-center ms-lg-3 gap-2">
            <div className="d-none d-lg-flex align-items-center me-2">
              {userData?.photo ? (
                <img src={userData.photo} alt="Usuario" className="rounded-circle avatar-sm me-2" />
              ) : (
                <div className="rounded-circle bg-secondary avatar-sm avatar-placeholder me-2">
                  {userData?.name?.charAt(0) || "U"}
                </div>
              )}
              <span className="text-light small fw-semibold">{userData?.name || "Usuario"}</span>
            </div>

            <div className="position-relative" ref={notifRef}>
              <button
                className="btn btn-outline-light btn-sm position-relative"
                onClick={() => setOpenNotifications((prev) => !prev)}
                aria-label="Notificaciones"
              >
                <i className="fas fa-bell"></i>
                {notifications.length > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger notif-badge">
                    {notifications.length}
                  </span>
                )}
              </button>

              {openNotifications && (
                <div className="notif-dropdown card bg-dark border-secondary shadow-lg mt-2">
                  <div className="card-header bg-primary text-white fw-bold">Notificaciones</div>
                  <div className="card-body p-0">
                    {notifications.length === 0 ? (
                      <p className="text-muted text-center py-3 mb-0">Sin notificaciones</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n._id} className="border-bottom border-secondary px-3 py-2">
                          <p className="mb-1 small">{n.texto}</p>
                          <small className="text-muted">{new Date(n.fecha).toLocaleString()}</small>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button className="btn btn-outline-light btn-sm" onClick={onOpenSettings}>
              <i className="fas fa-cog"></i>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
