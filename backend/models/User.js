// ============================================================
// models/User.js  - Le modèle de données pour un Utilisateur
// ============================================================
// Un "modèle" Mongoose = la structure d'un document MongoDB
// C'est comme une classe qui décrit un objet

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs"); // pour chiffrer les mots de passe

// Le "Schema" définit la STRUCTURE du document dans la base
const userSchema = new mongoose.Schema(
  {
    // Chaque champ a un type et des règles
    name: {
      type: String,
      required: [true, "Le nom est obligatoire"],
      trim: true, // supprime les espaces avant/après
      minlength: [2, "Le nom doit avoir au moins 2 caractères"],
    },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true, // pas deux comptes avec le même email
      lowercase: true, // stocké en minuscules
      trim: true,
      // Validation basique d'email
      match: [/^\S+@\S+\.\S+$/, "Format d'email invalide"],
    },
    password: {
      type: String,
      required: [true, "Le mot de passe est obligatoire"],
      minlength: [6, "Le mot de passe doit avoir au moins 6 caractères"],
    },
  },
  {
    // Options du schema
    timestamps: true, // ajoute automatiquement createdAt et updatedAt
  }
);

// MIDDLEWARE : avant chaque sauvegarde, chiffrer le mot de passe
// "pre('save')" = exécuté AVANT de sauvegarder dans la DB
userSchema.pre("save", async function (next) {
  // Si le mot de passe n'a pas changé, on ne re-chiffre pas
  if (!this.isModified("password")) return next();

  // Chiffrement : bcrypt transforme "monpassword" en "hashed_string_illisible"
  // Le "10" = niveau de sécurité (plus c'est haut, plus c'est lent)
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// MÉTHODE : vérifier si un mot de passe correspond au hash stocké
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Exporter le modèle pour l'utiliser dans les routes
module.exports = mongoose.model("User", userSchema);
