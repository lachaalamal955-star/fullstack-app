// ============================================================
// src/api.js  - Centralise tous les appels à notre API
// ============================================================
// Au lieu de répéter fetch("http://localhost:5000/api/...") partout,
// on centralise ici. En production, l'URL change automatiquement.

import axios from "axios";

// En développement : appelle localhost:5000 (grâce au "proxy" dans package.json)
// En production : appelle le même serveur (URL relative)
const API = axios.create({
  baseURL: "/api",  // /api sera complété par le proxy en dev, ou le vrai serveur en prod
});

// INTERCEPTEUR : ajoute automatiquement le token JWT à CHAQUE requête
// Sans ça, il faudrait manuellement ajouter le token partout
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // récupère le token stocké
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---- FONCTIONS D'AUTHENTIFICATION ----

export const register = (data) => API.post("/auth/register", data);
export const login = (data) => API.post("/auth/login", data);
export const getMe = () => API.get("/auth/me");

// ---- FONCTIONS POUR LES TODOS ----

export const getTodos = () => API.get("/todos");
export const createTodo = (data) => API.post("/todos", data);
export const updateTodo = (id, data) => API.put(`/todos/${id}`, data);
export const deleteTodo = (id) => API.delete(`/todos/${id}`);

export default API;
