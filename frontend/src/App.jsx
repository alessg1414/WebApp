import React, { useState, useEffect } from "react";
import SearchResults from "./pages/SearchResults";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import SettingsModal from "./components/SettingsModal";
import Home from "./pages/Home";
import Seguidores from "./pages/Seguidores";
import Seguidos from "./pages/Seguidos";
import PantallaPrincipalComunidades from "./Comunidades/PantallaPrincipalComunidades";
import CrearComunidad from "./Comunidades/CrearComunidad";
import ComunidadDetalle from "./pages/ComunidadDetalle";
import Profile from "./pages/Profile";
import UserProfilePage from "./pages/UserProfilePage";
import Amistades from "./pages/Amistades";
import Seguimientos from "./pages/Seguimientos";
import Feed from "./pages/Feed";
import AdminPanel from "./pages/AdminPanel";

const getCurrentUserFromStorage = () => {
  const user = JSON.parse(sessionStorage.getItem("user"));
  if (!user) return null;
  return {
    id: user._id || user.id,
    name: user.name || "Nombre del Usuario",
    email: user.email || "",
    bio: user.bio || "",
    location: user.location || "Ubicación no especificada",
    photo: user.photo || "",
  };
};

export default function App() {
  const [userData, setUserData] = useState(() => {
    return getCurrentUserFromStorage() || {
      name: "Nombre del Usuario",
      bio: "",
      location: "Ubicación no especificada",
      photo: "",
    };
  });

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "user" || e.key === null) {
        const updatedUser = getCurrentUserFromStorage();
        if (updatedUser) setUserData(updatedUser);
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <>
      <Sidebar />
      <Header userData={userData} onOpenSettings={() => setSettingsOpen(true)} />
      <main className="page-content">
        <div className="container-fluid py-4 px-3 px-md-4">
          <Routes>
            <Route path="/" element={<Home userData={userData} />} />
            <Route path="feed" element={<Feed />} />
            <Route path="comunidades" element={<PantallaPrincipalComunidades />} />
            <Route path="comunidades/explorar" element={<PantallaPrincipalComunidades />} />
            <Route path="comunidades/crear" element={<CrearComunidad />} />
            <Route path="comunidad/:id" element={<ComunidadDetalle />} />
            <Route path="amistades" element={<Amistades />} />
            <Route path="seguimientos" element={<Seguimientos />} />
            <Route path="seguidores" element={<Seguidores />} />
            <Route path="seguidos" element={<Seguidos />} />
            <Route path="perfil" element={<Profile />} />
            <Route path="usuario/:id" element={<UserProfilePage />} />
            <Route path="admin" element={<AdminPanel />} />
            <Route path="search" element={<SearchResults />} />
          </Routes>
        </div>
      </main>
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        userData={userData}
        setUserData={setUserData}
      />
    </>
  );
}
