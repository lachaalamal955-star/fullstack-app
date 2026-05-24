// ============================================================
// src/pages/Register.js  - Page d'inscription
// ============================================================

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) {
      return setError("Le mot de passe doit avoir au moins 6 caractères");
    }
    setLoading(true);
    try {
      const res = await register(formData);
      loginUser(res.data.token, res.data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Créer un compte</h1>
        <p style={styles.subtitle}>Rejoignez-nous en quelques secondes.</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Nom complet</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Votre nom"
              required
              style={styles.input}
            />
          </div>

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
            <label style={styles.label}>Mot de passe (6 caractères min.)</label>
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
            {loading ? "Création..." : "Créer mon compte"}
          </button>
        </form>

        <p style={styles.link}>
          Déjà un compte ?{" "}
          <Link to="/login" style={{ color: "#4f46e5" }}>Se connecter</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh", display: "flex", alignItems: "center",
    justifyContent: "center", background: "#f5f5f5", padding: "1rem",
  },
  card: {
    background: "white", borderRadius: "12px", padding: "2rem",
    width: "100%", maxWidth: "400px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
  },
  title: { margin: "0 0 0.5rem", color: "#1a1a2e" },
  subtitle: { color: "#666", marginBottom: "1.5rem" },
  error: {
    background: "#fee2e2", color: "#991b1b", padding: "0.75rem",
    borderRadius: "8px", marginBottom: "1rem", fontSize: "0.9rem",
  },
  field: { marginBottom: "1rem" },
  label: { display: "block", marginBottom: "0.4rem", fontWeight: "500", color: "#333" },
  input: {
    width: "100%", padding: "0.7rem", border: "1px solid #ddd",
    borderRadius: "8px", fontSize: "1rem", outline: "none", boxSizing: "border-box",
  },
  button: {
    width: "100%", padding: "0.8rem", background: "#4f46e5",
    color: "white", border: "none", borderRadius: "8px", fontSize: "1rem", cursor: "pointer",
  },
  link: { textAlign: "center", marginTop: "1rem", color: "#666" },
};

export default Register;
