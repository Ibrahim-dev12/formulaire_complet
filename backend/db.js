
const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),

  // Autoriser la récupération de la clé publique RSA
  allowPublicKeyRetrieval: true,
});

db.connect((err) => {
  if (err) {
    console.error("Erreur de connexion MySQL :", err.message);
    return;
  }

  console.log("Connexion à MySQL réussie !");
});

module.exports = db;
