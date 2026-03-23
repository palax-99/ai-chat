import { useState } from "react";
import "./App.css";

function App() {
  const [messaggi, setMessaggi] = useState([]);
  const [input, setInput] = useState("");
  const [caricamento, setCaricamento] = useState(false);

  async function inviaMessaggio() {
    if (!input.trim()) return;

    const nuoviMessaggi = [...messaggi, { role: "user", content: input }];
    setMessaggi(nuoviMessaggi);
    setInput("");
    setCaricamento(true);

    const risposta = await fetch("http://localhost:3001/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: nuoviMessaggi }),
    });

    const reader = risposta.body.getReader();
    const decoder = new TextDecoder();
    let testoCompleto = "";

    setMessaggi((prev) => [...prev, { role: "assistant", content: "" }]);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const righe = chunk.split("\n").filter((r) => r.startsWith("data: "));

      for (const riga of righe) {
        const dati = riga.replace("data: ", "");
        if (dati === "[DONE]") break;
        try {
          const parsed = JSON.parse(dati);
          testoCompleto += parsed.text;
          setMessaggi((prev) => {
            const aggiornati = [...prev];
            aggiornati[aggiornati.length - 1] = { role: "assistant", content: testoCompleto };
            return aggiornati;
          });
        } catch (e) {
          console.error(e);
        }
      }
    }

    setCaricamento(false);
  }

  function gestisciTasto(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      inviaMessaggio();
    }
  }

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px", fontFamily: "sans-serif" }}>
      <h1>💬 AI Chat</h1>

      <div
        style={{
          border: "1px solid #ccc",
          borderRadius: "8px",
          padding: "16px",
          height: "500px",
          overflowY: "auto",
          marginBottom: "16px",
          backgroundColor: "#f9f9f9",
        }}
      >
        {messaggi.length === 0 && <p style={{ color: "#999" }}>Scrivi un messaggio per iniziare...</p>}
        {messaggi.map((msg, i) => (
          <div key={i} style={{ marginBottom: "12px", textAlign: msg.role === "user" ? "right" : "left" }}>
            <span
              style={{
                display: "inline-block",
                padding: "8px 12px",
                borderRadius: "12px",
                backgroundColor: msg.role === "user" ? "#0084ff" : "#e5e5ea",
                color: msg.role === "user" ? "white" : "black",
                maxWidth: "70%",
                whiteSpace: "pre-wrap",
              }}
            >
              {msg.content}
            </span>
          </div>
        ))}
        {caricamento && <p style={{ color: "#999" }}>Claude sta scrivendo...</p>}
      </div>

      <div style={{ display: "flex", gap: "8px" }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={gestisciTasto}
          placeholder="Scrivi un messaggio..."
          style={{ flex: 1, padding: "8px", borderRadius: "8px", border: "1px solid #ccc", resize: "none", height: "50px" }}
        />
        <button
          onClick={inviaMessaggio}
          disabled={caricamento}
          style={{ padding: "8px 16px", borderRadius: "8px", backgroundColor: "#0084ff", color: "white", border: "none", cursor: "pointer" }}
        >
          Invia
        </button>
      </div>
    </div>
  );
}

export default App;
