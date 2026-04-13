import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../js/login";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) return setError("Las contraseñas no coinciden");
    setLoading(true);
    try {
      const data = await api.register(form.name, form.email, form.password);
      if (data?.user) {
        sessionStorage.setItem("user", JSON.stringify(data.user));
        navigate("/app");
      } else {
        setError(data?.message || "Error al registrar");
      }
    } catch (err) {
      setError(err.message || "Error al registrar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-dark">
      <div className="card bg-dark border-secondary" style={{ width: "100%", maxWidth: "420px" }}>
        <div className="card-body p-4">
          <h2 className="text-center text-primary mb-4">Tribus</h2>
          <h5 className="text-center text-light mb-4">Crear Cuenta</h5>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Nombre</label>
              <input className="form-control bg-secondary text-light border-0" name="name" value={form.name} onChange={handleChange} required placeholder="Tu nombre" />
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control bg-secondary text-light border-0" name="email" value={form.email} onChange={handleChange} required placeholder="tu@email.com" />
            </div>
            <div className="mb-3">
              <label className="form-label">Contraseña</label>
              <input type="password" className="form-control bg-secondary text-light border-0" name="password" value={form.password} onChange={handleChange} required placeholder="********" />
            </div>
            <div className="mb-3">
              <label className="form-label">Confirmar contraseña</label>
              <input type="password" className="form-control bg-secondary text-light border-0" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} required placeholder="********" />
            </div>
            <div className="d-grid mb-3">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
                {loading ? "Registrando..." : "Registrarse"}
              </button>
            </div>
          </form>
          <div className="text-center">
            <span className="text-muted">¿Ya tienes cuenta? </span>
            <Link to="/login" className="text-info">Inicia sesión</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
