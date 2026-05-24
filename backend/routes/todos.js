// ============================================================
// routes/todos.js  - Routes CRUD pour les tâches
// ============================================================
// CRUD = Create, Read, Update, Delete
// Ces 4 opérations correspondent aux méthodes HTTP :
//   GET    = lire
//   POST   = créer
//   PUT    = modifier
//   DELETE = supprimer

const express = require("express");
const Todo = require("../models/Todo");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

// Toutes les routes de todos nécessitent d'être connecté
// authMiddleware est appliqué à TOUTES les routes de ce fichier
router.use(authMiddleware);


// -------------------------------------------------------
// GET /api/todos  - Lire toutes ses tâches
// -------------------------------------------------------
router.get("/", async (req, res) => {
  try {
    // Trouver uniquement les todos de l'utilisateur connecté
    // req.user.id vient du token JWT décodé par authMiddleware
    const todos = await Todo.find({ user: req.user.id })
      .sort({ createdAt: -1 }); // les plus récentes en premier

    res.json({ todos, count: todos.length });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});


// -------------------------------------------------------
// POST /api/todos  - Créer une tâche
// -------------------------------------------------------
router.post("/", async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || title.trim() === "") {
      return res.status(400).json({ message: "Le titre est requis" });
    }

    const todo = await Todo.create({
      title: title.trim(),
      user: req.user.id, // associer à l'utilisateur connecté
    });

    res.status(201).json({ 
      message: "Tâche créée !",
      todo 
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});


// -------------------------------------------------------
// PUT /api/todos/:id  - Modifier une tâche
// -------------------------------------------------------
// :id est un paramètre dynamique dans l'URL
router.put("/:id", async (req, res) => {
  try {
    const { title, completed } = req.body;

    // Trouver et modifier LA tâche qui appartient à cet utilisateur
    // findOneAndUpdate() = trouver + modifier en une seule opération
    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id }, // condition : bon id ET bon user
      { title, completed },
      { new: true, runValidators: true } // retourner le document mis à jour
    );

    if (!todo) {
      return res.status(404).json({ 
        message: "Tâche non trouvée ou non autorisé" 
      });
    }

    res.json({ message: "Tâche mise à jour !", todo });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});


// -------------------------------------------------------
// DELETE /api/todos/:id  - Supprimer une tâche
// -------------------------------------------------------
router.delete("/:id", async (req, res) => {
  try {
    const todo = await Todo.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id, // sécurité : on ne peut supprimer QUE ses propres tâches
    });

    if (!todo) {
      return res.status(404).json({ 
        message: "Tâche non trouvée ou non autorisé" 
      });
    }

    res.json({ message: "Tâche supprimée !" });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
