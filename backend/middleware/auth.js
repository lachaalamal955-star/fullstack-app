// ============================================================
// middleware/auth.js  - Vérification du token JWT
// ============================================================
// Un middleware = une fonction qui s'exécute ENTRE la requête
// et la réponse. Ici : vérifier que l'utilisateur est connecté.

const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  // 1. Récupérer le token depuis les headers de la requête
  //    Format attendu : "Authorization: Bearer eyJ..."
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ 
      message: "Accès refusé : token manquant. Connectez-vous d'abord." 
    });
  }

  // 2. Extraire le token (enlever "Bearer ")
  const token = authHeader.split(" ")[1];

  try {
    // 3. Vérifier et décoder le token
    //    jwt.verify() vérifie la signature avec notre JWT_SECRET
    //    Si le token est expiré ou modifié, ça lance une erreur
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Ajouter les infos de l'utilisateur à la requête
    //    Accessible dans les routes suivantes via req.user
    req.user = decoded;

    // 5. Passer au prochain middleware ou à la route
    next();
  } catch (error) {
    return res.status(401).json({ 
      message: "Token invalide ou expiré. Reconnectez-vous." 
    });
  }
};

module.exports = authMiddleware;
