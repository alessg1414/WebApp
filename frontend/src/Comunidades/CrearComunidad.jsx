import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function CrearComunidad() {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const userId = user?._id || user?.id;

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    categoria: "",
    visibilidad: "publica",
    reglas: "",
    tags: "",
    banner: "",
  });
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleBannerFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm({ ...form, banner: reader.result });
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleBannerFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) return alert("El nombre es obligatorio");
    setLoading(true);
    try {
      const payload = {
        nombre: form.nombre,
        descripcion: form.descripcion,
        categoria: form.categoria,
        visibilidad: form.visibilidad,
        reglas: form.reglas,
        banner: form.banner,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        idCreador: userId,
      };
      const response = await axios.post("http://localhost:5000/api/comunidades", payload);
      alert("Comunidad creada");
      navigate(`/app/comunidad/${response.data._id}`);
    } catch (error) {
      alert(error.response?.data?.message || "Error al crear comunidad");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <h4 className="text-light mb-4">Crear Comunidad</h4>
        <div className="card bg-dark border-secondary">
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              {/* Banner */}
              <div
                className={`border border-dashed rounded p-5 text-center mb-3 ${dragActive ? "border-primary bg-primary bg-opacity-10" : "border-secondary"}`}
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                role="button"
                onClick={() => document.getElementById("bannerInput").click()}
              >
                {form.banner ? (
                  <img src={form.banner} alt="Banner" className="img-fluid rounded" style={{ maxHeight: "200px" }} />
                ) : (
                  <>
                    <i className="fas fa-image fa-3x text-muted mb-2"></i>
                    <p className="text-muted mb-0">Arrastra una imagen o haz clic para subir banner</p>
                  </>
                )}
                <input id="bannerInput" type="file" accept="image/*" className="d-none" onChange={(e) => handleBannerFile(e.target.files?.[0])} />
              </div>

              <div className="mb-3">
                <label className="form-label">Nombre *</label>
                <input className="form-control bg-secondary text-light border-0" name="nombre" value={form.nombre} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Descripción</label>
                <textarea className="form-control bg-secondary text-light border-0" name="descripcion" value={form.descripcion} onChange={handleChange} rows="3" />
              </div>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">Categoría</label>
                  <input className="form-control bg-secondary text-light border-0" name="categoria" value={form.categoria} onChange={handleChange} placeholder="ej: Tecnología" />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Visibilidad</label>
                  <select className="form-select bg-secondary text-light border-0" name="visibilidad" value={form.visibilidad} onChange={handleChange}>
                    <option value="publica">Pública</option>
                    <option value="privada">Privada</option>
                  </select>
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Tags (separados por coma)</label>
                <input className="form-control bg-secondary text-light border-0" name="tags" value={form.tags} onChange={handleChange} placeholder="tag1, tag2, tag3" />
              </div>
              <div className="mb-3">
                <label className="form-label">Reglas</label>
                <textarea className="form-control bg-secondary text-light border-0" name="reglas" value={form.reglas} onChange={handleChange} rows="3" placeholder="Reglas de la comunidad..." />
              </div>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-outline-light" onClick={() => navigate(-1)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Creando..." : "Crear Comunidad"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
