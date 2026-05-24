// ============================================================
// routes/auth.js  - Routes pour l'inscription et la connexion
// ============================================================

const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// -------------------------------------------------------
// POST /api/auth/register  - Créer un compte
// -------------------------------------------------------
router.post("/register", async (req, res) => {
  try {
    // 1. Récupérer les données envoyées dans le body
    const { name, email, password } = req.body;

    // 2. Vérifier que tous les champs sont présents
    if (!name || !email || !password) {
      return res.status(400).json({ 
        message: "Tous les champs sont obligatoires (name, email, password)" 
      });
    }

    // 3. Vérifier si l'email existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        message: "Cet email est déjà utilisé" 
      });
    }

    // 4. Créer l'utilisateur (le mot de passe est chiffré automatiquement
    //    grâce au middleware "pre save" dans models/User.js)
    const user = await User.create({ name, email, password });

    // 5. Créer un token JWT
    //    Ce token prouve que l'utilisateur est connecté
    //    Il contient l'ID et l'email, et expire dans 7 jours
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // 6. Répondre avec le token et les infos (sans le mot de passe !)
    res.status(201).json({
      message: "Compte créé avec succès !",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    // Erreur de validation Mongoose (ex: email invalide)
    if (error.name === "ValidationError") {
      return res.status(400).json({ 
        message: Object.values(error.errors).map(e => e.message).join(", ")
      });
    }
    console.error("Erreur register:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});


// -------------------------------------------------------
// POST /api/auth/login  - Se connecter
// -------------------------------------------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        message: "Email et mot de passe requis" 
      });
    }

    // 1. Trouver l'utilisateur par email
    const user = await User.findOne({ email });
    if (!user) {
      // Message volontairement vague (sécurité)
      return res.status(401).json({ 
        message: "Email ou mot de passe incorrect" 
      });
    }

    // 2. Vérifier le mot de passe avec bcrypt
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        message: "Email ou mot de passe incorrect" 
      });
    }

    // 3. Créer le token JWT
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Connexion réussie !",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Erreur login:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
});


// -------------------------------------------------------
// GET /api/auth/me  - Voir son profil (route protégée)
// -------------------------------------------------------
const authMiddleware = require("../middleware/auth");

router.get("/me", authMiddleware, async (req, res) => {
  try {
    // req.user contient les données décodées du token
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
