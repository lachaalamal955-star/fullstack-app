// ============================================================
// src/pages/Dashboard.js  - Page principale avec les todos
// ============================================================

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getTodos, createTodo, updateTodo, deleteTodo } from "../api";

const Dashboard = () => {
  const { user, logoutUser } = useAuth();
  const [todos, setTodos] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Charger les todos au démarrage
  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      const res = await getTodos();
      setTodos(res.data.todos);
    } catch (err) {
      setError("Erreur lors du chargement des tâches");
    } finally {
      setLoading(false);
    }
  };

  // Ajouter une tâche
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const res = await createTodo({ title: newTitle });
      setTodos([res.data.todo, ...todos]); // ajouter en tête de liste
      setNewTitle("");
    } catch (err) {
      setError("Erreur lors de l'ajout");
    }
  };

  // Cocher/décocher une tâche
  const handleToggle = async (todo) => {
    try {
      const res = await updateTodo(todo._id, { completed: !todo.completed });
      setTodos(todos.map(t => t._id === todo._id ? res.data.todo : t));
    } catch (err) {
      setError("Erreur lors de la mise à jour");
    }
  };

  // Supprimer une tâche
  const handleDelete = async (id) => {
    try {
      await deleteTodo(id);
      setTodos(todos.filter(t => t._id !== id));
    } catch (err) {
      setError("Erreur lors de la suppression");
    }
  };

  const completed = todos.filter(t => t.completed).length;

  return (
    <div style={styles.container}>
      {/* En-tête */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Mes Tâches</h1>
          <p style={styles.welcome}>Bonjour, {user?.name} 👋</p>
        </div>
        <button onClick={logoutUser} style={styles.logoutBtn}>
          Déconnexion
        </button>
      </div>

      {/* Stats */}
      <div style={styles.stats}>
        <div style={styles.statCard}>
          <span style={styles.statNum}>{todos.length}</span>
          <span style={styles.statLabel}>Total</span>
        </div>
        <div style={styles.statCard}>
          <span style={{ ...styles.statNum, color: "#16a34a" }}>{completed}</span>
          <span style={styles.statLabel}>Terminées</span>
        </div>
        <div style={styles.statCard}>
          <span style={{ ...styles.statNum, color: "#d97706" }}>{todos.length - completed}</span>
          <span style={styles.statLabel}>En cours</span>
        </div>
      </div>

      {/* Erreur */}
      {error && (
        <div style={styles.error} onClick={() => setError("")}>
          {error} (cliquer pour fermer)
        </div>
      )}

      {/* Formulaire d'ajout */}
      <form onSubmit={handleAdd} style={styles.form}>
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Ajouter une nouvelle tâche..."
          style={styles.input}
        />
        <button type="submit" style={styles.addBtn}>Ajouter</button>
      </form>

      {/* Liste des tâches */}
      {loading ? (
        <p style={{ textAlign: "center", color: "#666" }}>Chargement...</p>
      ) : todos.length === 0 ? (
        <div style={styles.empty}>
          <p>Aucune tâche pour le moment.</p>
          <p style={{ fontSize: "0.85rem" }}>Ajoutez votre première tâche ci-dessus !</p>
        </div>
      ) : (
        <ul style={styles.list}>
          {todos.map((todo) => (
            <li key={todo._id} style={styles.todoItem}>
              {/* Checkbox */}
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => handleToggle(todo)}
                style={styles.checkbox}
              />
              {/* Titre */}
              <span style={{
                ...styles.todoTitle,
                textDecoration: todo.completed ? "line-through" : "none",
                color: todo.completed ? "#999" : "#333",
              }}>
                {todo.title}
              </span>
              {/* Date */}
              <span style={styles.todoDate}>
                {new Date(todo.createdAt).toLocaleDateString("fr-FR")}
              </span>
              {/* Bouton supprimer */}
              <button
                onClick={() => handleDelete(todo._id)}
                style={styles.deleteBtn}
                title="Supprimer"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "700px", margin: "0 auto", padding: "2rem 1rem",
    fontFamily: "sans-serif",
  },
  header: {
    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
    marginBottom: "1.5rem",
  },
  title: { margin: 0, color: "#1a1a2e", fontSize: "1.8rem" },
  welcome: { margin: "0.3rem 0 0", color: "#666" },
  logoutBtn: {
    padding: "0.5rem 1rem", background: "transparent", border: "1px solid #ddd",
    borderRadius: "8px", cursor: "pointer", color: "#666",
  },
  stats: { display: "flex", gap: "1rem", marginBottom: "1.5rem" },
  statCard: {
    flex: 1, background: "white", borderRadius: "10px", padding: "1rem",
    textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    display: "flex", flexDirection: "column",
  },
  statNum: { fontSize: "1.8rem", fontWeight: "bold", color: "#4f46e5" },
  statLabel: { fontSize: "0.8rem", color: "#999", marginTop: "0.2rem" },
  error: {
    background: "#fee2e2", color: "#991b1b", padding: "0.75rem",
    borderRadius: "8px", marginBottom: "1rem", cursor: "pointer",
  },
  form: { display: "flex", gap: "0.75rem", marginBottom: "1.5rem" },
  input: {
    flex: 1, padding: "0.75rem 1rem", border: "1px solid #ddd",
    borderRadius: "8px", fontSize: "1rem", outline: "none",
  },
  addBtn: {
    padding: "0.75rem 1.5rem", background: "#4f46e5", color: "white",
    border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "500",
    whiteSpace: "nowrap",
  },
  list: { listStyle: "none", padding: 0, margin: 0 },
  todoItem: {
    display: "flex", alignItems: "center", gap: "0.75rem",
    background: "white", borderRadius: "10px", padding: "1rem",
    marginBottom: "0.75rem", boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  },
  checkbox: { width: "18px", height: "18px", cursor: "pointer", accentColor: "#4f46e5" },
  todoTitle: { flex: 1, fontSize: "0.95rem" },
  todoDate: { fontSize: "0.75rem", color: "#bbb", whiteSpace: "nowrap" },
  deleteBtn: {
    background: "none", border: "none", color: "#ccc",
    cursor: "pointer", fontSize: "1rem", padding: "0.2rem 0.4rem",
    borderRadius: "4px",
  },
  empty: {
    textAlign: "center", color: "#999", padding: "3rem",
    background: "white", borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  },
};

export default Dashboard;
