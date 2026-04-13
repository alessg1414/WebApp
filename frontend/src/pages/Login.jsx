import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../js/login";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login(email, password);
      if (data?.user) {
        sessionStorage.setItem("user", JSON.stringify(data.user));
        navigate("/app");
      } else {
        setError(data?.message || "Email o contraseña incorrectos");
      }
    } catch (err) {
      setError(err.message || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-dark">
      <div className="card bg-dark border-secondary" style={{ width: "100%", maxWidth: "420px" }}>
        <div className="card-body p-4">
          <h2 className="text-center text-primary mb-4">Tribus</h2>
          <h5 className="text-center text-light mb-4">Iniciar Sesión</h5>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control bg-secondary text-light border-0"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="tu@email.com"
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Contraseña</label>
              <input
                type="password"
                className="form-control bg-secondary text-light border-0"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="********"
              />
            </div>
            <div className="d-grid mb-3">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
                {loading ? "Entrando..." : "Iniciar Sesión"}
              </button>
            </div>
          </form>
          <div className="text-center">
            <Link to="/reset-password" className="text-info d-block mb-2">¿Olvidaste tu contraseña?</Link>
            <span className="text-muted">¿No tienes cuenta? </span>
            <Link to="/register" className="text-info">Regístrate</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
