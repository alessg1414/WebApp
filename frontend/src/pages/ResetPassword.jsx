import React, { useState } from "react";
import { Link } from "react-router-dom";

export default function ResetPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequest = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error");
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error");
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-dark">
      <div className="card bg-dark border-secondary" style={{ width: "100%", maxWidth: "420px" }}>
        <div className="card-body p-4">
          <h2 className="text-center text-primary mb-4">Tribus</h2>
          <h5 className="text-center text-light mb-4">Recuperar Contraseña</h5>
          {error && <div className="alert alert-danger">{error}</div>}

          {step === 1 && (
            <form onSubmit={handleRequest}>
              <div className="mb-3">
                <label className="form-label">Email de tu cuenta</label>
                <input type="email" className="form-control bg-secondary text-light border-0" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="tu@email.com" />
              </div>
              <div className="d-grid mb-3">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Enviando..." : "Enviar código"}
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleReset}>
              <div className="mb-3">
                <label className="form-label">Código de verificación</label>
                <input className="form-control bg-secondary text-light border-0" value={code} onChange={(e) => setCode(e.target.value)} required placeholder="Código" />
              </div>
              <div className="mb-3">
                <label className="form-label">Nueva contraseña</label>
                <input type="password" className="form-control bg-secondary text-light border-0" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required placeholder="********" />
              </div>
              <div className="d-grid mb-3">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Reseteando..." : "Resetear contraseña"}
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="text-center">
              <div className="text-success mb-3"><i className="fas fa-check-circle fa-3x"></i></div>
              <h5>¡Contraseña actualizada!</h5>
              <p className="text-muted">Ya puedes iniciar sesión con tu nueva contraseña.</p>
              <Link to="/login" className="btn btn-primary">Iniciar sesión</Link>
            </div>
          )}

          <div className="text-center mt-3">
            <Link to="/login" className="text-info">Volver a Iniciar Sesión</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
