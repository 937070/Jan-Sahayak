import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useApp, AI_QUICK_SUGGESTIONS } from "../context/AppContext";

/**
 * Safely renders AI Markdown text (bold, bullet/numbered lists, [label](url) & bare https:// URLs)
 * into semantic React elements without dangerouslySetInnerHTML.
 */
function renderInlineTokens(text, keyPrefix) {
  const tokenRegex = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>()]+[^\s<>().,;!?])/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(<strong key={`${keyPrefix}-b-${idx++}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("[")) {
      const m = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(token);
      if (m) {
        parts.push(
          <a
            key={`${keyPrefix}-a-${idx++}`}
            href={m[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="ai-inline-link"
          >
            {m[1]} ↗
          </a>
        );
      } else {
        parts.push(token);
      }
    } else {
      parts.push(
        <a
          key={`${keyPrefix}-u-${idx++}`}
          href={token}
          target="_blank"
          rel="noopener noreferrer"
          className="ai-inline-link"
        >
          {token} ↗
        </a>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

function FormattedAiMessage({ text }) {
  const lines = String(text || "").split(/\r?\n/);
  const blocks = [];
  let listItems = [];
  let listType = null;

  function flushList(keyBase) {
    if (listItems.length === 0) return;
    if (listType === "ol") {
      blocks.push(
        <ol key={`ol-${keyBase}`} className="ai-md-list">
          {listItems.map((item, i) => (
            <li key={i}>{renderInlineTokens(item, `ol-${keyBase}-${i}`)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`ul-${keyBase}`} className="ai-md-list">
          {listItems.map((item, i) => (
            <li key={i}>{renderInlineTokens(item, `ul-${keyBase}-${i}`)}</li>
          ))}
        </ul>
      );
    }
    listItems = [];
    listType = null;
  }

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    const ulMatch = /^[-*•]\s+(.*)$/.exec(line);
    const olMatch = /^\d+\.\s+(.*)$/.exec(line);

    if (ulMatch) {
      if (listType && listType !== "ul") flushList(idx);
      listType = "ul";
      listItems.push(ulMatch[1]);
    } else if (olMatch) {
      if (listType && listType !== "ol") flushList(idx);
      listType = "ol";
      listItems.push(olMatch[1]);
    } else {
      flushList(idx);
      blocks.push(
        <p key={`p-${idx}`} className="ai-md-para">
          {renderInlineTokens(line, `p-${idx}`)}
        </p>
      );
    }
  });

  flushList("end");
  return <div className="ai-md-body">{blocks}</div>;
}

export default function AiHelpPage() {
  const { district, chatMessages, sendChatMessage, resetChat } = useApp();

  const [inputText, setInputText] = useState("");
  const [voiceLang, setVoiceLang] = useState("en-IN");
  const [autoSendVoice, setAutoSendVoice] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (_) {}
      }
    };
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (!inputText.trim()) return;
    setVoiceError("");
    sendChatMessage(inputText, "chat");
    setInputText("");
  }

  function handleVoiceToggle() {
    setVoiceError("");

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_) {}
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError(
        "Voice input is not supported in this browser. Please use Google Chrome or Microsoft Edge, or type your question below."
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = voiceLang;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      let latestTranscript = "";

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let combined = "";
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript;
        }
        latestTranscript = combined.trim();
        setInputText(latestTranscript);
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setVoiceError(
            "Microphone access was denied. Click the lock/mic icon in your browser address bar to allow microphone permission, then try again."
          );
        } else if (event.error === "no-speech") {
          setVoiceError("No speech was detected. Please tap the mic and speak clearly.");
        } else if (event.error === "audio-capture") {
          setVoiceError("No microphone was found on your device. Please type your question below.");
        } else if (event.error !== "aborted") {
          setVoiceError(`Voice recognition error (${event.error}). Please type your question.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        if (latestTranscript) {
          if (autoSendVoice) {
            sendChatMessage(latestTranscript, "voice");
            setInputText("");
          } else if (inputRef.current) {
            inputRef.current.focus();
          }
        }
      };

      recognition.start();
    } catch (_) {
      setIsListening(false);
      setVoiceError("Could not start microphone. Please check browser permissions or type below.");
    }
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
              Ask naturally in English, Hindi, or Hinglish for schemes, documents &amp; portals in{" "}
              <strong>{district}</strong>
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
                <span className="online-dot"></span> Conversational Civic AI • {district}, Bihar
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

            if (msg.type === "markdown") {
              return (
                <div key={msg.id} className="chat-row bot">
                  <div className="chat-bot-badge" aria-hidden="true">
                    🤖
                  </div>
                  <div className="chat-bubble">
                    <FormattedAiMessage text={msg.text} />
                    <div className="bot-verified-strip">
                      ✓ Gemini AI Guidance • Verified {msg.verifiedDate}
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

        {/* Live Listening Indicator or Friendly Voice Error */}
        {isListening && (
          <div className="voice-status-banner listening" role="status" aria-live="polite">
            <span className="voice-pulse-dot" aria-hidden="true"></span>
            <span>
              Listening ({voiceLang === "hi-IN" ? "Hindi • हिन्दी" : "English • India"})... Speak now
            </span>
            <button type="button" className="text-btn" onClick={handleVoiceToggle}>
              Stop
            </button>
          </div>
        )}

        {voiceError && (
          <div className="voice-status-banner error" role="alert">
            <span>⚠️ {voiceError}</span>
            <button type="button" className="text-btn" onClick={() => setVoiceError("")}>
              Dismiss
            </button>
          </div>
        )}

        <form className="ai-input-bar" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask AI Sahayak in English, Hindi, or Hinglish..."
            aria-label="Ask AI Sahayak"
          />

          <div className="voice-controls-group">
            <button
              type="button"
              className="voice-lang-toggle"
              title="Switch speech recognition language (English / Hindi)"
              onClick={() => setVoiceLang((prev) => (prev === "en-IN" ? "hi-IN" : "en-IN"))}
            >
              {voiceLang === "en-IN" ? "EN" : "हिं"}
            </button>
            <label className="voice-autosend-label" title="Auto-submit when speech ends">
              <input
                type="checkbox"
                checked={autoSendVoice}
                onChange={(e) => setAutoSendVoice(e.target.checked)}
              />
              <span>Auto</span>
            </label>
            <button
              type="button"
              className={`ai-mic-btn ${isListening ? "listening" : ""}`}
              title={isListening ? "Stop listening" : "Speak your question"}
              aria-label={isListening ? "Stop voice input" : "Start voice input"}
              onClick={handleVoiceToggle}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z" />
              </svg>
            </button>
          </div>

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
