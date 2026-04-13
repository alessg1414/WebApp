import React, { useState, useEffect } from "react";

export default function SettingsModal({ open, onClose, userData, setUserData }) {
  const [temp, setTemp] = useState(userData || {});
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [userTarget, setUserTarget] = useState("");
  const [reportReason, setReportReason] = useState("");

  useEffect(() => {
    setTemp(userData || {});
  }, [userData]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTemp({ ...temp, [name]: value });
  };

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onloadend = () => setTemp({ ...temp, photo: reader.result });
    reader.readAsDataURL(f);
  };

  const apiBase = (import.meta.env && import.meta.env.VITE_API_BASE) || "http://localhost:5000/api";
  const userId = userData?._id || userData?.id || userData?.ID || null;

  const parseResponse = async (res) => {
    try {
      const text = await res.text();
      if (!text) return null;
      return JSON.parse(text);
    } catch {
      return null;
    }
  };

  const save = async () => {
    try {
      const res = await fetch(`${apiBase}/usuarios/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: temp.name,
          fotoPerfil: temp.photo,
          biografia: temp.bio,
          ubicacion: temp.location,
        }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Error al actualizar perfil");
      }
      const u = await res.json();
      setUserData({ ...userData, name: u.name, bio: u.biografia, location: u.ubicacion, photo: u.fotoPerfil });
      alert("Perfil actualizado correctamente");
      onClose();
    } catch (err) {
      alert(err.message || "Error al guardar perfil");
    }
  };

  const changePassword = async () => {
    if (!oldPassword || !newPassword) return alert("Rellena ambas contraseñas");
    try {
      const res = await fetch(`${apiBase}/usuarios/${userId}/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      const data = await parseResponse(res);
      if (!res.ok) throw new Error(data?.message || `Error ${res.status}`);
      alert(data?.message || "Contraseña cambiada");
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      alert(err.message || "Error cambiando contraseña");
    }
  };

  const deactivateAccount = async () => {
    if (!confirm("¿Estás seguro de desactivar tu cuenta?")) return;
    try {
      const res = await fetch(`${apiBase}/usuarios/${userId}/deactivate`, { method: "PATCH" });
      const data = await parseResponse(res);
      if (!res.ok) throw new Error(data?.message || `Error ${res.status}`);
      alert(data?.message || "Cuenta desactivada");
    } catch (err) {
      alert(err.message || "Error");
    }
  };

  const blockUser = async () => {
    if (!userTarget) return alert("Introduce nombre de usuario a bloquear");
    try {
      const res = await fetch(`${apiBase}/usuarios/${userId}/block`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUsername: userTarget }),
      });
      const data = await parseResponse(res);
      if (!res.ok) throw new Error(data?.message || `Error ${res.status}`);
      alert(data?.message || "Usuario bloqueado");
      setUserTarget("");
    } catch (err) {
      alert(err.message || "Error");
    }
  };

  const unblockUser = async () => {
    if (!userTarget) return alert("Introduce nombre de usuario a desbloquear");
    try {
      const res = await fetch(`${apiBase}/usuarios/${userId}/unblock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUsername: userTarget }),
      });
      const data = await parseResponse(res);
      if (!res.ok) throw new Error(data?.message || `Error ${res.status}`);
      alert(data?.message || "Usuario desbloqueado");
      setUserTarget("");
    } catch (err) {
      alert(err.message || "Error");
    }
  };

  const reportUser = async () => {
    if (!userTarget || !reportReason) return alert("Introduce usuario y motivo");
    try {
      const res = await fetch(`${apiBase}/reportes/usuario`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportedUsername: userTarget,
          reportingUsername: userData.username || userData.name || userData.email,
          reason: reportReason,
        }),
      });
      const data = await parseResponse(res);
      if (!res.ok) throw new Error(data?.message || `Error ${res.status}`);
      alert("Reporte enviado");
      setUserTarget("");
      setReportReason("");
    } catch (err) {
      alert(err.message || "Error");
    }
  };

  return (
    <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.6)" }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog modal-lg modal-dialog-scrollable">
        <div className="modal-content bg-dark text-light">
          <div className="modal-header border-secondary">
            <h5 className="modal-title">Configuración del Perfil</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            {/* Profile */}
            <div className="accordion" id="settingsAccordion">
              <div className="accordion-item bg-dark border-secondary">
                <h2 className="accordion-header">
                  <button className="accordion-button bg-dark text-light" type="button" data-bs-toggle="collapse" data-bs-target="#collapseProfile">
                    Perfil
                  </button>
                </h2>
                <div id="collapseProfile" className="accordion-collapse collapse show" data-bs-parent="#settingsAccordion">
                  <div className="accordion-body">
                    <div className="mb-3">
                      <label className="form-label">Nombre</label>
                      <input className="form-control bg-secondary text-light border-0" name="name" value={temp.name || ""} onChange={handleChange} />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Biografía</label>
                      <textarea className="form-control bg-secondary text-light border-0" name="bio" value={temp.bio || ""} onChange={handleChange} rows="3" />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Ubicación</label>
                      <input className="form-control bg-secondary text-light border-0" name="location" value={temp.location || ""} onChange={handleChange} />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Foto de perfil</label>
                      <input type="file" accept="image/*" className="form-control bg-secondary text-light border-0" onChange={handleFile} />
                      {temp.photo && <img src={temp.photo} alt="Preview" className="mt-2 rounded avatar-lg" />}
                    </div>
                  </div>
                </div>
              </div>

              <div className="accordion-item bg-dark border-secondary">
                <h2 className="accordion-header">
                  <button className="accordion-button collapsed bg-dark text-light" type="button" data-bs-toggle="collapse" data-bs-target="#collapsePassword">
                    Contraseña
                  </button>
                </h2>
                <div id="collapsePassword" className="accordion-collapse collapse" data-bs-parent="#settingsAccordion">
                  <div className="accordion-body">
                    <div className="mb-3">
                      <label className="form-label">Contraseña actual</label>
                      <input type="password" className="form-control bg-secondary text-light border-0" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Nueva contraseña</label>
                      <input type="password" className="form-control bg-secondary text-light border-0" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                    </div>
                    <button className="btn btn-primary" onClick={changePassword}>Cambiar contraseña</button>
                  </div>
                </div>
              </div>

              <div className="accordion-item bg-dark border-secondary">
                <h2 className="accordion-header">
                  <button className="accordion-button collapsed bg-dark text-light" type="button" data-bs-toggle="collapse" data-bs-target="#collapseAccount">
                    Cuenta
                  </button>
                </h2>
                <div id="collapseAccount" className="accordion-collapse collapse" data-bs-parent="#settingsAccordion">
                  <div className="accordion-body">
                    <button className="btn btn-danger" onClick={deactivateAccount}>Desactivar cuenta</button>
                  </div>
                </div>
              </div>

              <div className="accordion-item bg-dark border-secondary">
                <h2 className="accordion-header">
                  <button className="accordion-button collapsed bg-dark text-light" type="button" data-bs-toggle="collapse" data-bs-target="#collapseActions">
                    Bloquear / Reportar usuarios
                  </button>
                </h2>
                <div id="collapseActions" className="accordion-collapse collapse" data-bs-parent="#settingsAccordion">
                  <div className="accordion-body">
                    <div className="mb-3">
                      <label className="form-label">Nombre de usuario</label>
                      <input className="form-control bg-secondary text-light border-0" value={userTarget} onChange={(e) => setUserTarget(e.target.value)} placeholder="nombre de usuario" />
                    </div>
                    <div className="d-flex gap-2 mb-3">
                      <button className="btn btn-warning btn-sm" onClick={blockUser}>Bloquear</button>
                      <button className="btn btn-outline-warning btn-sm" onClick={unblockUser}>Desbloquear</button>
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Motivo del reporte</label>
                      <input className="form-control bg-secondary text-light border-0" value={reportReason} onChange={(e) => setReportReason(e.target.value)} placeholder="Motivo" />
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={reportUser}>Reportar usuario</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-footer border-secondary">
            <button className="btn btn-outline-light" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" onClick={save}>Guardar</button>
          </div>
        </div>
      </div>
    </div>
  );
}
