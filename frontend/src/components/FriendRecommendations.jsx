import React, { useState, useEffect } from "react";
import UserProfileModal from "./UserProfileModal";

export default function FriendRecommendations({ userId, limit = 5 }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!userId) return;
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`http://localhost:5000/api/usuarios/recommendations/${userId}?limit=${limit}`);
        if (!response.ok) throw new Error("Error al cargar recomendaciones");
        setRecommendations(await response.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, [userId, limit]);

  if (loading) return <div className="text-center text-muted py-3">Cargando recomendaciones...</div>;
  if (error) return <div className="text-center text-danger py-3">Error: {error}</div>;
  if (recommendations.length === 0) return <div className="text-center text-muted py-3">No hay recomendaciones disponibles</div>;

  return (
    <div className="card bg-dark border-secondary">
      <div className="card-header bg-primary">
        <h6 className="mb-0 text-white"><i className="fas fa-user-plus me-2"></i>Usuarios recomendados</h6>
      </div>
      <div className="list-group list-group-flush">
        {recommendations.map((user) => (
          <div
            key={user._id}
            className="list-group-item list-group-item-action bg-dark text-light border-secondary d-flex align-items-center gap-3"
            role="button"
            onClick={() => { setSelectedUserId(user._id); setIsModalOpen(true); }}
          >
            {user.fotoPerfil ? (
              <img src={user.fotoPerfil} alt={user.name} className="rounded-circle avatar-md" />
            ) : (
              <div className="rounded-circle bg-primary avatar-md avatar-placeholder">{user.name.charAt(0)}</div>
            )}
            <div className="min-width-0">
              <h6 className="mb-0 text-truncate">{user.name}</h6>
              <small className="text-muted text-truncate d-block">{user.email}</small>
            </div>
          </div>
        ))}
      </div>
      <UserProfileModal userId={selectedUserId} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
