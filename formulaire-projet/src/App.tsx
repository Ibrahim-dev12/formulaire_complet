import { useEffect, useState, } from "react";
import "./App.css";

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

  useEffect(() => {
  async function chargerMessages() {
    try {
      const response = await fetch("http://127.0.0.1:5000/messages");

      if (!response.ok) {
        throw new Error("Impossible de récupérer les messages.");
      }

      const data: Message[] = await response.json();
console.log("Messages reçus depuis MySQL :", data);
setMessages(data);;

    } catch (error) {
      console.error("Erreur :", error);
    }
  }

  chargerMessages();
}, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    
   try {
      const response = await fetch("http://127.0.0.1:5000/messages",  {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nom, email, message }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de l'envoi du message !");
      }

      alert(data.message);

const responseMessages = await fetch(
  "http://127.0.0.1:5000/messages"
);

const messagesActualises: Message[] = await responseMessages.json();

setMessages(messagesActualises);      

    setNom("");
    setEmail("");
    setMessage("");

  } catch (error) {
    console.error("Erreur :", error);
    alert("Erreur lors de l'envoi du message !");
  }
}

  return (
    <div className="App">
      <h1>Envoyer Des Messages</h1>
      <form action="" onSubmit={handleSubmit}>
        <label>
          Nom:
          <input
            type="text"
            placeholder="entrez votre nom svp"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
          />
        </label>
        <br />
        <label>
          Email:{" "}
          <input
            type="email"
            placeholder="entrez votre email svp"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <br />
        <label className="message">Message:</label>{" "}
        <textarea
          placeholder="entrez votre message svp"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <br />
        <button type="submit" value="envoyer">
          {" "}
          envoyer
        </button>
      </form>
<h2>Contenu de ma base de données</h2>

<table>
  <thead>
    <tr>
      <th>ID</th>
      <th>Nom</th>
      <th>Email</th>
      <th>Message</th>
      <th>Date de création</th>
    </tr>
  </thead>

  <tbody>
    {messages.map((item) => (
      <tr key={item.id}>
        <td>{item.id}</td>
        <td>{item.nom}</td>
        <td>{item.email}</td>
        <td>{item.message}</td>
        <td>{new Date(item.date_creation).toLocaleString()}</td>
      </tr>
    ))}
  </tbody>
</table>
</div>
  );
}