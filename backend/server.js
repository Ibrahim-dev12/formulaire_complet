
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

// Création du serveur
const app = express();

// Configuration
app.use(cors());
app.use(express.json());

// Route d'accueil
app.get("/", (req, res) => {
  res.send("Serveur backend opérationnel !");
});

// Route pour enregistrer les messages
app.post("/messages", (req, res) => {
  console.log("Route POST /messages appelée");
  console.log("Données reçues :", req.body);

  const { nom, email, message } = req.body;

  // Vérification des champs
  if (!nom || !email || !message) {
    return res.status(400).json({
      message: "Tous les champs sont obligatoires."
    });
  }

  // Requête SQL
  const sql = `
    INSERT INTO messages (nom, email, message, date_creation)
    VALUES (?, ?, ?, NOW())
  `;

  // Enregistrement dans MySQL
  db.query(sql, [nom, email, message], (err, result) => {
    if (err) {
      console.error("ERREUR MYSQL :", err);

      return res.status(500).json({
        message: "Erreur lors de l'enregistrement."
      });
    }

    console.log("Message enregistré :", result.insertId);

    return res.status(201).json({
      message: "Message enregistré avec succès !",
      id: result.insertId
    });
  });
});


// Route pour récupérer tous les messages
app.get("/messages", (req, res) => {

  const sql = "SELECT * FROM messages ORDER BY id DESC";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("ERREUR MYSQL :", err);

      return res.status(500).json({
        message: "Erreur lors de la récupération des messages."
      });
    }

    res.status(200).json(results);
  });

});

console.log("VERSION EXPRESS :", require("express/package.json").version);

// Route pour supprimer un message
app.delete("/messages/:id", (req, res) => {
  const id = req.params.id;

  const sql = "DELETE FROM messages WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("ERREUR MYSQL :", err);
      return res.status(500).json({
        message: "Erreur lors de la suppression."
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Message introuvable."
      });
    }

    res.status(200).json({
      message: "Message supprimé avec succès !"
    });
  });
});


// Route pour modifier un message
app.put("/messages/:id", (req, res) => {
  const id = req.params.id;
  const { nom, email, message } = req.body;

  // Vérification des champs
  if (!nom || !email || !message) {
    return res.status(400).json({
      message: "Tous les champs sont obligatoires."
    });
  }

  // Vérifier si le message existe
  const verification = "SELECT id FROM messages WHERE id = ?";

  db.query(verification, [id], (err, results) => {
    if (err) {
      console.error("ERREUR MYSQL :", err);
      return res.status(500).json({
        message: "Erreur lors de la vérification."
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "Message introuvable."
      });
    }

    // Requête SQL de modification
    const sql = `
      UPDATE messages
      SET nom = ?, email = ?, message = ?
      WHERE id = ?
    `;

    db.query(sql, [nom, email, message, id], (err) => {
      if (err) {
        console.error("ERREUR MYSQL :", err);
        return res.status(500).json({
          message: "Erreur lors de la modification."
        });
      }

      res.status(200).json({
        message: "Message modifié avec succès !"
      });
    });
  });
});

// Démarrage du serveur
const PORT = process.env.PORT || 5000;

console.log("ROUTES :", app.router.stack.map(r => ({
  path: r.route?.path,
  methods: r.route?.methods
})));

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
