// ============================================================
// src/pages/Login.js  - Page de connexion
// ============================================================

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  // États locaux du formulaire
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Hooks
  const { loginUser } = useAuth();   // fonction pour se connecter (contexte)
  const navigate = useNavigate();     // pour rediriger après connexion

  // Mise à jour d'un champ du formulaire
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(""); // effacer l'erreur quand l'utilisateur tape
  };

  // Soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault(); // empêcher le rechargement de la page
    setLoading(true);
    setError("");

    try {
      // Appel API
      const res = await login(formData);
      
      // Stocker le token et les infos utilisateur
      loginUser(res.data.token, res.data.user);
      
      // Rediriger vers le dashboard
      navigate("/dashboard");
    } catch (err) {
      // Afficher le message d'erreur de l'API
      setError(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Connexion</h1>
        <p style={styles.subtitle}>Bienvenue ! Connectez-vous à votre compte.</p>

        {/* Affichage de l'erreur */}
        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="votre@email.com"
              required
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Mot de passe</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              style={styles.input}
            />
          </div>

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p style={styles.link}>
          Pas encore de compte ?{" "}
          <Link to="/register" style={{ color: "#4f46e5" }}>
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  );
};

// Styles CSS en objets JavaScript
const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f5f5f5",
    padding: "1rem",
  },
  card: {
    background: "white",
    borderRadius: "12px",
    padding: "2rem",
    width: "100%",
    maxWidth: "400px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
  },
  title: { margin: "0 0 0.5rem", color: "#1a1a2e" },
  subtitle: { color: "#666", marginBottom: "1.5rem" },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "0.75rem",
    borderRadius: "8px",
    marginBottom: "1rem",
    fontSize: "0.9rem",
  },
  field: { marginBottom: "1rem" },
  label: { display: "block", marginBottom: "0.4rem", fontWeight: "500", color: "#333" },
  input: {
    width: "100%",
    padding: "0.7rem",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "1rem",
    outline: "none",
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: "0.8rem",
    background: "#4f46e5",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontSize: "1rem",
    cursor: "pointer",
    marginTop: "0.5rem",
  },
  link: { textAlign: "center", marginTop: "1rem", color: "#666" },
};

export default Login;
