// ============================================================
// src/context/AuthContext.js  - Gestion globale de l'auth
// ============================================================
// Le "Context" React = une façon de partager des données
// entre TOUS les composants sans passer des props partout
// Ici : savoir si l'utilisateur est connecté ou non

import React, { createContext, useContext, useState, useEffect } from "react";
import { getMe } from "../api";

// 1. Créer le contexte (comme une "boîte" partagée)
const AuthContext = createContext(null);

// 2. Le Provider = composant qui englobe toute l'app
//    et fournit les données à tous les enfants
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);       // utilisateur connecté (ou null)
  const [loading, setLoading] = useState(true); // true pendant le chargement initial

  // Au démarrage de l'app : vérifier si un token est déjà stocké
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // Si un token existe, vérifier qu'il est encore valide
      getMe()
        .then((res) => setUser(res.data.user))
        .catch(() => {
          // Token expiré ou invalide : on nettoie
          localStorage.removeItem("token");
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false); // pas de token = pas connecté
    }
  }, []);

  // Connexion : stocker le token et les infos utilisateur
  const loginUser = (token, userData) => {
    localStorage.setItem("token", token);
    setUser(userData);
  };

  // Déconnexion : supprimer le token
  const logoutUser = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. Hook personnalisé pour utiliser le contexte facilement
//    Dans n'importe quel composant : const { user } = useAuth();
export const useAuth = () => useContext(AuthContext);
