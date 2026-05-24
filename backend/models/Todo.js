// ============================================================
// models/Todo.js  - Le modèle pour une Tâche (Todo)
// ============================================================

const mongoose = require("mongoose");

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Le titre est obligatoire"],
      trim: true,
      maxlength: [200, "Titre trop long"],
    },
    completed: {
      type: Boolean,
      default: false, // par défaut, une tâche n'est pas terminée
    },
    // Référence vers l'utilisateur qui a créé cette tâche
    // ObjectId = l'identifiant unique d'un document MongoDB
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // référence au modèle "User"
      required: true,
    },
  },
  {
    timestamps: true, // createdAt et updatedAt automatiques
  }
);

module.exports = mongoose.model("Todo", todoSchema);
