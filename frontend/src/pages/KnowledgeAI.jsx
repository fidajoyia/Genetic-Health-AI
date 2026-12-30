import React, { useState, useRef, useEffect } from "react";
import "./KnowledgeAI.css";
import API_BASE_URL from "../config";

function KnowledgeAI() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am your Genetic Health knowledge assistant. Now I can answer ANYTHING - Ask me about Thalassemia, Hemophilia, Breast Cancer, or 'I have fever and chest pain today, what should I do?'"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const quickPrompts = [
    { label: "Thalassemia", icon: "🩸" },
    { label: "Hemophilia", icon: "🩺" },
    { label: "BRCA1 Breast Cancer", icon: "🧬" },
    { label: "Sweat Chloride", icon: "🧪" }
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    setMessages((prev) => [...prev, { sender: "user", text: query }]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      // Gemini ab backend se call hota hai (API key server par rehti hai, browser mein nahi)
      const response = await fetch(`${API_BASE_URL}/api/predictions/ai-chat/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "AI server error");

      const botReply = data.answer || "No response";
      setMessages((prev) => [...prev, { sender: "bot", text: botReply }]);

    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { sender: "bot", text: `Error: ${error.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="knowledge-ai-chat-wrapper">
      <div className="chat-messages-area">
        {messages.map((msg, i) => (
          <div key={i} className={`chat-bubble-row ${msg.sender}`}>
            {msg.sender === "bot" && <div className="bot-avatar-icon">🤖</div>}
            <div className={`chat-bubble ${msg.sender}`}>{msg.text}</div>
          </div>
        ))}
        {loading && <div className="chat-bubble-row bot"><div className="bot-avatar-icon">🤖</div><div className="chat-bubble bot">Thinking...</div></div>}
        <div ref={bottomRef} />
      </div>
      <div className="quick-prompts-container">
        {quickPrompts.map((p, idx) => (
          <button key={idx} className="prompt-pill-btn" disabled={loading} onClick={() => handleSend(p.label)}><span>{p.icon}</span><span>{p.label}</span></button>
        ))}
      </div>
      <div className="chat-input-section">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="chat-input-form">
          <input type="text" placeholder="Ask about a condition, biomarker, or gene..." value={input} disabled={loading} onChange={(e) => setInput(e.target.value)} className="chat-text-input" />
          <button type="submit" disabled={loading} className="chat-send-btn">{loading? "..." : "Send ↗"}</button>
        </form>
        <p className="chat-disclaimer-note">Educational demo responses only — not a substitute for professional medical advice.</p>
      </div>
    </div>
  );
}
export default KnowledgeAI;