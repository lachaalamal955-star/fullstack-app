// ============================================================
// src/App.js  - Composant principal + système de routes
// ============================================================

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

// Composant pour protéger les routes privées
// Si l'utilisateur n'est pas connecté, redirige vers /login
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div style={{ padding: "2rem" }}>Chargement...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// Composant pour les routes publiques (login, register)
// Si déjà connecté, redirige vers /dashboard
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div style={{ padding: "2rem" }}>Chargement...</div>;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  return (
    // AuthProvider englobe tout pour que le contexte soit disponible partout
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Route par défaut : redirige vers /login */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Routes publiques (accessibles sans connexion) */}
          <Route
            path="/login"
            element={<PublicRoute><Login /></PublicRoute>}
          />
          <Route
            path="/register"
            element={<PublicRoute><Register /></PublicRoute>}
          />

          {/* Routes privées (nécessitent d'être connecté) */}
          <Route
            path="/dashboard"
            element={<PrivateRoute><Dashboard /></PrivateRoute>}
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
