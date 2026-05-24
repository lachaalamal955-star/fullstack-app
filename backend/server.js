// ============================================================
// server.js  - Le coeur du backend
// ============================================================

// 1. CHARGER LES VARIABLES D'ENVIRONNEMENT (.env)
//    Doit être EN PREMIER avant tout le reste
require("dotenv").config();

// 2. IMPORTER LES MODULES NÉCESSAIRES
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");

// 3. IMPORTER NOS ROUTES (créées dans /routes/)
const authRoutes = require("./routes/auth");
const todoRoutes = require("./routes/todos");

// 4. CRÉER L'APPLICATION EXPRESS
const app = express();

// 5. MIDDLEWARES - traitements appliqués à CHAQUE requête
// -------------------------------------------------------

// Sécurité : ajoute des headers HTTP de protection
app.use(helmet({
  contentSecurityPolicy: false, // désactivé pour servir React
}));

// CORS : autorise le frontend à appeler le backend
// En développement, React tourne sur localhost:3000
// En production, tout vient du même serveur donc pas de pb
app.use(cors({
  origin: process.env.NODE_ENV === "production" 
    ? true  // accepte toutes les origines en prod (même domaine)
    : "http://localhost:3000",
  credentials: true,
}));

// Permet de lire le JSON dans le body des requêtes
app.use(express.json());

// Log simple de chaque requête (utile pour débugger)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next(); // passe à la suite
});


// 6. ROUTES API
// -------------------------------------------------------
// Toutes les routes commencent par /api/ pour bien les distinguer
app.use("/api/auth", authRoutes);   // /api/auth/register, /api/auth/login
app.use("/api/todos", todoRoutes);  // /api/todos (GET, POST, PUT, DELETE)

// Route de test pour vérifier que l'API fonctionne
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "Le serveur fonctionne !",
    timestamp: new Date().toISOString()
  });
});


// 7. SERVIR LE FRONTEND REACT EN PRODUCTION
// -------------------------------------------------------
// Quand on fait "npm run build" dans /frontend, React crée /frontend/build/
// On dit à Express de servir ces fichiers comme un site statique
if (process.env.NODE_ENV === "production") {
  // Sert les fichiers statiques (JS, CSS, images) depuis /frontend/build
  app.use(express.static(path.join(__dirname, "../frontend/build")));

  // Pour TOUTES les autres routes (non-API), renvoie index.html
  // C'est nécessaire pour que React Router fonctionne
  // Sans ça, /dashboard et /profile donneraient une erreur 404
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/build/index.html"));
  });
}


// 8. CONNEXION À MONGODB
// -------------------------------------------------------
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("ERREUR : MONGO_URI manquant dans .env !");
  process.exit(1); // arrête le serveur
}

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connecté avec succès !");
    // On démarre le serveur SEULEMENT si la DB est connectée
    app.listen(PORT, () => {
      console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
      console.log(`   Mode : ${process.env.NODE_ENV || "development"}`);
    });
  })
  .catch((err) => {
    console.error("❌ Erreur de connexion MongoDB :", err.message);
    process.exit(1);
  });
