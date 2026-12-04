import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { MessageCircle, X, Send, Sparkles, Bot } from "lucide-react";
import "./Chatbot.css";

const QUICK_PROMPTS = [
  "What are your membership plans?",
  "Which workout is best for fat loss?",
  "How do I calculate my BMI?",
];

const renderFormattedMessage = (text) => {
  if (!text) return null;
  const lines = text.split("\n");

  return lines.map((line, lineIdx) => {
    const normalizedLine = line.replace(/^\s*[-*]\s+/, "• ");
    const parts = normalizedLine.split(/\*\*(.+?)\*\*/g);

    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, partIdx) => {
          const cleanPart = part.replace(/\*\*/g, "");
          return partIdx % 2 === 1 ? (
            <strong key={partIdx}>{cleanPart}</strong>
          ) : (
            <React.Fragment key={partIdx}>{cleanPart}</React.Fragment>
          );
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
};

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "model",
      text: "Hey! I'm Elite Edge AI Coach powered by Google AI Studio. Ask me about membership plans, workouts, or fitness goals!",
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading) return;

    const updatedHistory = [...messages, { role: "user", text: trimmed }];
    setMessages(updatedHistory);
    setInput("");
    setLoading(true);

    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL || "http://localhost:4000"}/api/chat`,
        {
        message: trimmed,
        history: messages,
      });

      setMessages((prev) => [
        ...prev,
        { role: "model", text: data.reply || "No response received." },
      ]);
    } catch (error) {
      const errMsg =
        error.response?.data?.message ||
        "Could not connect to the AI assistant. Make sure the backend is running.";
      setMessages((prev) => [...prev, { role: "model", text: errMsg, isError: true }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="chatbot-container">
      {isOpen && (
        <div className="chatbot-window glass-card" role="dialog" aria-label="Elite Edge AI Coach">
          <div className="chatbot-header">
            <div className="chatbot-title">
              <div className="chatbot-avatar">
                <Bot size={20} />
              </div>
              <div>
                <h4>Elite Edge AI Coach</h4>
                <span className="chatbot-badge">
                  <Sparkles size={12} /> Google AI Studio
                </span>
              </div>
            </div>
            <button
              type="button"
              className="chatbot-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              <X size={20} />
            </button>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`chat-bubble ${msg.role === "user" ? "user" : "model"} ${
                  msg.isError ? "error" : ""
                }`}
              >
                {renderFormattedMessage(msg.text)}
              </div>
            ))}

            {loading && (
              <div className="chat-bubble model typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 2 && !loading && (
            <div className="chatbot-quick-prompts">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="quick-prompt-btn"
                  onClick={() => sendMessage(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="chatbot-input-form">
            <input
              type="text"
              className="chatbot-input"
              placeholder="Ask about plans, workouts, BMI..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button
              type="submit"
              className="chatbot-send-btn"
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="chatbot-fab"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close AI Coach" : "Open AI Coach"}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );
};

export default Chatbot;
