import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useApp, AI_QUICK_SUGGESTIONS } from "../context/AppContext";

export default function AiHelpPage() {
  const {
    district,
    chatMessages,
    sendChatMessage,
    resetChat,
    triggerVoiceCapture,
    voiceToast
  } = useApp();

  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendChatMessage(inputText, "chat");
    setInputText("");
  }

  return (
    <div className="page-container">
      <div className="view-banner-header">
        <div className="view-header-left">
          <Link to="/" className="back-btn" aria-label="Back to Home" style={{ textDecoration: "none" }}>
            ←
          </Link>
          <div>
            <h1>AI Sahayak (जन सहायक AI)</h1>
            <p>
              Ask about scholarships, RTPS certificates, PM-KISAN, loans, ration cards, or complaints
              in <strong>{district}</strong>
            </p>
          </div>
        </div>
        <button className="btn-outline-light" type="button" onClick={resetChat}>
          ↻ Reset Chat
        </button>
      </div>

      <div className="ai-assistant-shell ai-dedicated-page-shell">
        <div className="ai-header">
          <div className="ai-header-left">
            <div className="ai-avatar-ring" aria-hidden="true">
              🤖
            </div>
            <div>
              <h2>AI Sahayak Assistant</h2>
              <span className="ai-status-sub">
                <span className="online-dot"></span> Verified Civic Assistant • {district}, Bihar
              </span>
            </div>
          </div>
          <span className="trust-pill" style={{ fontSize: "0.72rem" }}>
            ✓ Official portals only
          </span>
        </div>

        <div className="ai-messages-area" aria-live="polite">
          {chatMessages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="chat-row user">
                  <div className="chat-bubble">{msg.text}</div>
                </div>
              );
            }

            if (msg.type === "typing") {
              return (
                <div key={msg.id} className="chat-row bot" aria-label="AI Sahayak is typing">
                  <div className="chat-bot-badge" aria-hidden="true">
                    🤖
                  </div>
                  <div className="chat-bubble">
                    <div className="bot-typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              );
            }

            if (msg.type === "structured" && msg.data) {
              const d = msg.data;
              return (
                <div key={msg.id} className="chat-row bot">
                  <div className="chat-bot-badge" aria-hidden="true">
                    🤖
                  </div>
                  <div className="chat-bubble">
                    <div>{d.intro}</div>
                    <ul className="bot-checklist">
                      <li>
                        ✅ <strong>Step-by-step guidance:</strong> {d.steps}
                      </li>
                      <li>
                        ✅ <strong>Required documents:</strong> {d.documents}
                      </li>
                      <li>
                        ✅ <strong>Official portal:</strong> {d.portalLabel}
                      </li>
                    </ul>
                    <div className="bot-verified-strip">Last verified: {d.verifiedDate}</div>
                    <a
                      className="bot-portal-link"
                      href={d.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View {d.portalLabel} → ↗
                    </a>
                    {d.secondaryPortalUrl && (
                      <a
                        className="bot-portal-link"
                        href={d.secondaryPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open {d.secondaryPortalLabel} → ↗
                      </a>
                    )}
                  </div>
                </div>
              );
            }

            if (msg.type === "chips") {
              return (
                <div key={msg.id} className="chat-row bot">
                  <div className="chat-bot-badge" aria-hidden="true">
                    🤖
                  </div>
                  <div className="chat-bubble">
                    <div>{msg.text}</div>
                    <div className="bot-inline-chips">
                      {(msg.chips || AI_QUICK_SUGGESTIONS).map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          className="prompt-chip"
                          onClick={() => sendChatMessage(chip.prompt, "chip")}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="chat-row bot">
                <div className="chat-bot-badge" aria-hidden="true">
                  🤖
                </div>
                <div className="chat-bubble">{msg.text}</div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        <div className="ai-suggested-chips">
          {AI_QUICK_SUGGESTIONS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              className="prompt-chip"
              onClick={() => sendChatMessage(chip.prompt, "chip")}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <form className="ai-input-bar" onSubmit={handleSubmit}>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask AI Sahayak in English or Hindi..."
            aria-label="Ask AI Sahayak"
          />
          <button
            type="button"
            className={`ai-mic-btn ${voiceToast.listening ? "listening" : ""}`}
            title="Voice input"
            aria-label="Toggle voice input"
            onClick={() =>
              triggerVoiceCapture((transcript) => {
                sendChatMessage(transcript, "voice");
              })
            }
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z" />
            </svg>
          </button>
          <button type="submit" className="ai-send-btn" aria-label="Send message">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
