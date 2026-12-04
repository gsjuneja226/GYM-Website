import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { MessageCircle, X, Send, Sparkles, Bot } from "lucide-react";
import "./Chatbot.css";

const QUICK_PROMPTS = [
  "What are your membership plans?",
  "Which workout is best for fat loss?",
  "How do I calculate my BMI?",
];

const BUILTIN_ANSWERS = {
  "what are your membership plans":
    "Here are our Elite Edge Fitness membership plans:\n- **Quarterly:** ₹18,000 for 3 months\n- **Half Yearly (Most Popular):** ₹34,000 for 6 months\n- **Yearly:** ₹67,000 for 12 months\n\nAll plans include 24/7 access, premium equipment, a free fitness consultation, lockers, and a 20-day freeze option. Visit the Pricing page to get started!",
  "which workout is best for fat loss":
    "For maximum fat loss, we recommend combining **HIIT Bootcamps** (short, intense bursts to burn calories fast) with **Strength & Conditioning** (to preserve and build lean muscle, boosting your metabolism). Check out our Workouts page or talk to our trainers for a tailored routine!",
  "how do i calculate my bmi":
    "You can calculate your Body Mass Index right on our **BMI** page! Just enter your **Height (cm)**, **Weight (kg)**, and **Gender**, then click **Calculate BMI** to get your score and personalized fitness category.",
};

const getBuiltInAnswer = (text) => {
  const normalized = text
    .toLowerCase()
    .trim()
    .replace(/[?!.]+$/, "");
  return BUILTIN_ANSWERS[normalized] || null;
};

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

    const builtInReply = getBuiltInAnswer(trimmed);
    if (builtInReply) {
      setMessages((prev) => [...prev, { role: "model", text: builtInReply }]);
      return;
    }

    setLoading(true);

    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:4000" : "")}/api/chat`,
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
