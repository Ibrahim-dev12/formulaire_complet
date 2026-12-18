
import { useEffect, useState } from "react";
import {Eye, Pencil, Trash2,} from "lucide-react";
import type { FormEvent } from "react";
import "./App.css";
import Swal from "sweetalert2";

interface Message {
  id: number;
  nom: string;
  email: string;
  message: string;
  date_creation: string;
}

export default function App() {
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  // ID du message en cours de modification
  const [editingId, setEditingId] = useState<number | null>(null);

  // Charger les messages depuis MySQL
  // Récupérer les messages depuis le serveur
async function recupererMessages(): Promise<Message[]> {
  const response = await fetch("http://127.0.0.1:5000/messages");

  if (!response.ok) {
    throw new Error("Impossible de récupérer les messages.");
  }

  return await response.json();
}

// Recharger les messages après une opération
async function chargerMessages() {
  try {
    const data = await recupererMessages();
    setMessages(data);
  } catch (error) {
    console.error("Erreur :", error);
  }
}

// Charger les messages à l'ouverture de la page
useEffect(() => {
  let actif = true;

  async function charger() {
    try {
      const data = await recupererMessages();

      if (actif) {
        setMessages(data);
      }
    } catch (error) {
      console.error("Erreur :", error);
    }
  }

  charger();

  return () => {
    actif = false;
  };
}, []);

  // Enregistrer ou modifier un message
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      const url = editingId
        ? `http://127.0.0.1:5000/messages/${editingId}`
        : "http://127.0.0.1:5000/messages";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nom, email, message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Une erreur est survenue.");
      }

      Swal.fire("Succès", data.message, "success");

      setNom("");
      setEmail("");
      setMessage("");
      setEditingId(null);

      await chargerMessages();

    } catch (error) {
      console.error("Erreur :", error);
      Swal.fire("Erreur", "Impossible d'enregistrer le message.", "error");
    }
  }

  // Remplir le formulaire pour modifier
  function modifierMessage(item: Message) {
    setEditingId(item.id);
    setNom(item.nom);
    setEmail(item.email);
    setMessage(item.message);
  }

  //voir message
  function voirMessage(item: Message) {
    setNom(item.nom);
    setEmail(item.email);
    setMessage(item.message);
    setEditingId(item.id);
  }

  // Supprimer un message
  async function supprimerMessage(id: number) {
    const confirmation = await Swal.fire({
      title: "Êtes-vous sûr ?",
      text: "Cette action est irréversible !",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Oui, supprimer !",
      cancelButtonText: "Annuler",

      buttonsStyling: false,
      customClass: {
        confirmButton: "btn-supprimer",
        cancelButton: "btn-annuler",
        actions: "btn-actions",
      },
    });

    if (!confirmation.isConfirmed) return;

    try {
      const response = await fetch(
        `http://127.0.0.1:5000/messages/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur de suppression.");
      }

      Swal.fire("Succès", data.message, "success");

      if (editingId === id) {
        annulerModification();
      }

      await chargerMessages();

    } catch (error) {
      console.error("Erreur :", error);
      Swal.fire("Erreur", "Impossible de supprimer le message.", "error");
    }
  }

  // Annuler la modification
  function annulerModification() {
    setEditingId(null);
    setNom("");
    setEmail("");
    setMessage("");
  }

  return (
    <>
      <div className="App">
        <h1>Envoyer Des Messages</h1>

        <form onSubmit={handleSubmit}>
          <label>
            Nom:
            <input
              type="text"
              placeholder="Entrez votre nom svp"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </label>

          <br />

          <label>
            Email:
            <input
              type="email"
              placeholder="Entrez votre email svp"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <br />

          <label className="message">Message:</label>

          <textarea
            placeholder="Entrez votre message svp"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />

          <br />

          <button type="submit">
            {editingId ? "Enregistrer les modifications" : "Envoyer"}
          </button>

          {editingId !== null && (
            <button type="button" onClick={annulerModification}>
              Annuler
            </button>
          )}
        </form>
      </div>

      <div className="Apps">
          <h2>Contenu de ma base de données</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Email</th>
              <th>Message</th>
              <th>Date de création</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {messages.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.nom}</td>
                <td>{item.email}</td>
                <td>{item.message}</td>
                <td>
                  {new Date(item.date_creation).toLocaleString()}
                </td>

                <td className="actions">

                  <button
                  type="button"
                  className="icon-button view"
                  title="Voir"
                  onClick={() => voirMessage(item)}
                  >
                  <Eye size={12} />
                  </button>

                  <button
                    type="button"
                    className="icon-button edit"
                    title="Modifier"
                    aria-label="Modifier"
                    onClick={() => modifierMessage(item)}
                  >
                    <Pencil size={12} />
                  </button>

                  <button
                    type="button"
                    className="icon-button delete"
                    title="Supprimer"
                    aria-label="Supprimer"
                    onClick={() => supprimerMessage(item.id)}
                  >
                    <Trash2 size={12} />
                  </button>

                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}