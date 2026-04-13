import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [searchType, setSearchType] = useState("users");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/app/search?q=${encodeURIComponent(query)}&type=${searchType}`);
    }
  };

  return (
    <form className="d-flex align-items-center" onSubmit={handleSearch}>
      <select
        value={searchType}
        onChange={(e) => setSearchType(e.target.value)}
        className="form-select form-select-sm bg-dark text-light border-secondary"
        style={{ width: "auto" }}
      >
        <option value="users">Usuarios</option>
        <option value="posts">Publicaciones</option>
      </select>
      <input
        type="text"
        placeholder={searchType === "users" ? "Buscar usuarios..." : "Buscar publicaciones..."}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="form-control form-control-sm bg-dark text-light border-secondary ms-1"
        style={{ minWidth: "180px" }}
      />
      <button type="submit" className="btn btn-sm btn-outline-info ms-1">
        <i className="fas fa-search"></i>
      </button>
    </form>
  );
}
