import React, { createContext, useContext, useState, useRef, useCallback } from "react";
import { CIVIC_DATA } from "../data/civicData";
import { insertRecord } from "../lib/supabase";

const AppContext = createContext(null);

export const AI_QUICK_SUGGESTIONS = [
  { label: "Scholarships & Eligibility", prompt: "Am I eligible for a scholarship?" },
  { label: "Caste / Income / Residence Cert", prompt: "How to apply for a caste/income certificate?" },
  { label: "PM-KISAN & Seed Subsidy", prompt: "PM-KISAN & farmer subsidy help" },
  { label: "Student Credit Card & Loans", prompt: "Student Credit Card & Mudra loan" },
  { label: "Ration Card & Pension", prompt: "Ration card & old age pension eligibility" },
  { label: "File FIR / Complaint", prompt: "How to register a complaint or police FIR?" }
];

export function getGoogleMapsUrl(office) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${office.name}, ${office.address}`
  )}`;
}

export function getDistrictOffices(district) {
  const list = CIVIC_DATA.publicOffices.filter((o) => o.district === district);
  if (list.length > 0) return list;
  return CIVIC_DATA.publicOffices.filter((o) => o.district === "Sitamarhi");
}

function matchesTerm(normalizedText, term) {
  const t = term.toLowerCase();
  if (/[^\x00-\x7F]/.test(t) || t.includes(" ") || t.includes("-") || t.includes("/")) {
    return normalizedText.includes(t);
  }
  const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(normalizedText);
}

function scoreKnowledgeEntry(normalizedText, entry) {
  let score = 0;
  if (Array.isArray(entry.phrases)) {
    for (const phrase of entry.phrases) {
      if (matchesTerm(normalizedText, phrase)) score += 5;
    }
  }
  if (Array.isArray(entry.keywords)) {
    for (const kw of entry.keywords) {
      if (matchesTerm(normalizedText, kw)) score += 2;
    }
  }
  return score;
}

const INITIAL_CHAT = [
  {
    id: "seed-welcome",
    role: "bot",
    type: "chips",
    text: "Namaste! I am AI Sahayak, your Bihar civic assistant. Ask any question in English, Hindi, or Hinglish — or pick a quick topic below:",
    chips: AI_QUICK_SUGGESTIONS.slice(0, 4)
  }
];

function serializeHistoryForApi(messages) {
  return messages
    .filter((m) => m.type !== "typing" && m.id !== "seed-welcome")
    .slice(-12)
    .map((m) => {
      if (m.role === "user") {
        return { role: "user", text: m.text };
      }
      if (m.type === "structured" && m.data) {
        return {
          role: "model",
          text: `${m.data.intro}\nSteps: ${m.data.steps}\nDocuments: ${m.data.documents}\nPortal: ${m.data.portalUrl}`
        };
      }
      return { role: "model", text: m.text || "" };
    })
    .filter((m) => m.text && m.text.trim().length > 0);
}

export function AppProvider({ children }) {
  const [district, setDistrict] = useState("Sitamarhi");
  const [persona, setPersona] = useState("all");
  const [notifications, setNotifications] = useState(() =>
    CIVIC_DATA.notifications.map((n) => ({ ...n }))
  );
  const [locationGranted, setLocationGranted] = useState(false);
  const [complaints, setComplaints] = useState(() => [...CIVIC_DATA.sampleComplaints]);
  const [chatMessages, setChatMessages] = useState(INITIAL_CHAT);
  const chatMessagesRef = useRef(INITIAL_CHAT);
  const [welcomeOpen, setWelcomeOpen] = useState(() => {
    try {
      const path = window.location.pathname || "/";
      const isHome = path === "/" || path === "/index.html" || path === "/home";
      return isHome && localStorage.getItem("jan_sahayak_welcomed") !== "1";
    } catch (_) {
      return false;
    }
  });
  const [voiceToast, setVoiceToast] = useState({ visible: false, text: "", listening: false });

  const updateChatMessages = useCallback((updater) => {
    setChatMessages((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      chatMessagesRef.current = next;
      return next;
    });
  }, []);

  const dismissWelcome = useCallback(() => {
    setWelcomeOpen(false);
    try {
      localStorage.setItem("jan_sahayak_welcomed", "1");
    } catch (_) {}
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const findAiFallbackResponse = useCallback(
    (userText, previousMessages = []) => {
      const raw = userText.trim();
      const q = raw.toLowerCase().replace(/\s+/g, " ");

      // 1. Score domain intents
      let bestEntry = null;
      let bestScore = 0;
      for (const entry of CIVIC_DATA.aiKnowledgeBase) {
        const s = scoreKnowledgeEntry(q, entry);
        if (s > bestScore) {
          bestScore = s;
          bestEntry = entry;
        }
      }

      // 2. Check for follow-up context if user asks "what documents do I need for that?" / "link?" / "steps?"
      const followUpTerms = ["that", "this", "same", "it", "documents", "required", "apply", "how", "steps", "link", "portal", "eligibility", "kaun sa", "kya lagega", "kaise"];
      if (bestScore === 0 && followUpTerms.some((t) => matchesTerm(q, t))) {
        const lastStructured = [...previousMessages]
          .reverse()
          .find((m) => m.role === "bot" && m.type === "structured" && m.data);
        if (lastStructured) {
          const prevData = lastStructured.data;
          return {
            role: "bot",
            type: "structured",
            source: "fallback",
            data: {
              ...prevData,
              intro: `Regarding ${prevData.portalLabel}, here are the exact details:`
            }
          };
        }
      }

      // 3. Nearby Office / District Help Desk intent
      const officeTerms = [
        "office",
        "offices",
        "help desk",
        "collectorate",
        "directions",
        "nearest",
        "nearby",
        "location",
        "address",
        "contact",
        "phone",
        "sitamarhi",
        "muzaffarpur",
        "sheohar",
        "darbhanga",
        "madhubani",
        "patna"
      ];
      const officeScore = officeTerms.reduce(
        (acc, term) => (matchesTerm(q, term) ? acc + 2 : acc),
        0
      );

      if (officeScore > bestScore && officeScore > 0) {
        const offices = getDistrictOffices(district);
        const policeOff = offices.find((o) => o.type === "Police Station") || offices[0];
        const blockOff = offices.find((o) => o.type === "Block Office") || offices[1] || offices[0];
        return {
          role: "bot",
          type: "structured",
          source: "fallback",
          data: {
            intro: `Here are verified public office contacts for ${district}, Bihar:`,
            steps: `Nearest Police Station: ${policeOff.name} (${policeOff.phone}). Block Office: ${blockOff.name} (${blockOff.phone}). Open the Nearby Offices page for Google Maps directions.`,
            documents: `Carry Aadhaar Card & any RTPS / application receipt when visiting (${policeOff.address}).`,
            portalLabel: `${district} District Administration Portal`,
            portalUrl: "https://sitamarhi.nic.in",
            verifiedDate: CIVIC_DATA.lastUpdated
          }
        };
      }

      // 4. Highest-scoring scheme/service intent
      if (bestEntry && bestScore > 0) {
        if (
          bestEntry.id === "police_complaints" &&
          !matchesTerm(q, "police") &&
          !matchesTerm(q, "fir") &&
          !matchesTerm(q, "cyber")
        ) {
          return {
            role: "bot",
            type: "structured",
            source: "fallback",
            data: {
              ...bestEntry,
              portalLabel: "Bihar Lok Shikayat Nivaran Portal",
              portalUrl: "https://lokshikayat.bihar.gov.in",
              secondaryPortalLabel: "CPGRAMS Central Grievance",
              secondaryPortalUrl: "https://pgportal.gov.in"
            }
          };
        }
        return { role: "bot", type: "structured", source: "fallback", data: bestEntry };
      }

      // 5. Greetings, Thanks & General Help
      const thankTerms = ["thanks", "thank you", "thankyou", "thx", "dhanyawad", "shukriya"];
      if (thankTerms.some((t) => matchesTerm(q, t))) {
        return {
          role: "bot",
          type: "chips",
          source: "fallback",
          text: `You're welcome! Let me know if you need help with any Bihar government service in ${district}. Pick a quick topic below:`,
          chips: AI_QUICK_SUGGESTIONS.slice(0, 4)
        };
      }

      const greetTerms = [
        "hi",
        "hello",
        "hey",
        "namaste",
        "good morning",
        "good afternoon",
        "good evening",
        "help",
        "who are you",
        "what can you do",
        "menu",
        "options"
      ];
      if (greetTerms.some((t) => matchesTerm(q, t))) {
        return {
          role: "bot",
          type: "chips",
          source: "fallback",
          text: `Namaste! I am AI Sahayak for ${district}, Bihar. Ask me about eligibility, required documents, or official portals — or pick a topic below:`,
          chips: AI_QUICK_SUGGESTIONS
        };
      }

      // 6. Polite fallback
      return {
        role: "bot",
        type: "chips",
        source: "fallback",
        text: `I couldn't find an exact match for "${raw}". Try asking about scholarships, Student Credit Card, RTPS certificates, PM-KISAN, ration cards, business loans, or complaints — or select one below:`,
        chips: AI_QUICK_SUGGESTIONS
      };
    },
    [district]
  );

  const sendChatMessage = useCallback(
    async (text, channel = "chat") => {
      const trimmed = (text || "").trim();
      if (!trimmed) return;

      const prevSnapshot = chatMessagesRef.current;
      const historyForApi = serializeHistoryForApi(prevSnapshot);

      const userId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const typingId = `t-${Date.now()}`;

      updateChatMessages((prev) => [
        ...prev.filter((m) => m.type !== "typing"),
        { id: userId, role: "user", text: trimmed },
        { id: typingId, role: "bot", type: "typing" }
      ]);

      let finalReply = null;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            history: historyForApi,
            district,
            persona
          })
        });

        if (res.ok) {
          const payload = await res.json();
          if (payload && typeof payload.reply === "string" && payload.reply.trim()) {
            finalReply = {
              role: "bot",
              type: "markdown",
              text: payload.reply.trim(),
              source: "gemini",
              model: payload.model || "gemini",
              verifiedDate: CIVIC_DATA.lastUpdated
            };
          }
        }
      } catch (_) {
        // Network / local preview without /api/chat — fall back cleanly
      }

      if (!finalReply) {
        await new Promise((r) => setTimeout(r, 260));
        finalReply = findAiFallbackResponse(trimmed, prevSnapshot);
      }

      const botId = `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      updateChatMessages((prev) => [
        ...prev.filter((m) => m.type !== "typing"),
        { id: botId, ...finalReply }
      ]);

      const matchedTopic =
        finalReply.type === "markdown"
          ? `Gemini AI (${finalReply.model || "gemini"})`
          : finalReply.data?.portalLabel || "Topic Suggestions";
      const portalUrl = finalReply.data?.portalUrl || null;

      insertRecord("ai_inquiries", {
        district,
        persona,
        query_text: trimmed,
        matched_topic: matchedTopic,
        portal_url: portalUrl,
        channel
      }).catch(() => {});
    },
    [district, persona, findAiFallbackResponse, updateChatMessages]
  );

  const resetChat = useCallback(() => {
    updateChatMessages(INITIAL_CHAT);
  }, [updateChatMessages]);

  const triggerVoiceCapture = useCallback((onTranscript, lang = "en-IN") => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceToast({
        visible: true,
        listening: false,
        text: "Voice search requires Google Chrome or Microsoft Edge."
      });
      setTimeout(() => {
        setVoiceToast({ visible: false, text: "", listening: false });
      }, 3000);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = lang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      setVoiceToast({
        visible: true,
        listening: true,
        text: `Listening (${lang === "hi-IN" ? "Hindi" : "English"})...`
      });

      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || "";
        if (transcript && onTranscript) onTranscript(transcript);
        setVoiceToast({ visible: true, listening: false, text: `Heard: "${transcript}"` });
        setTimeout(() => setVoiceToast({ visible: false, text: "", listening: false }), 1500);
      };

      rec.onerror = (ev) => {
        const msg =
          ev.error === "not-allowed" || ev.error === "service-not-allowed"
            ? "Microphone permission denied. Please allow mic access."
            : "Could not hear clearly. Please try again.";
        setVoiceToast({ visible: true, listening: false, text: msg });
        setTimeout(() => setVoiceToast({ visible: false, text: "", listening: false }), 2800);
      };

      rec.start();
    } catch (_) {
      setVoiceToast({
        visible: true,
        listening: false,
        text: "Microphone could not start. Please type your query."
      });
      setTimeout(() => setVoiceToast({ visible: false, text: "", listening: false }), 2600);
    }
  }, []);

  return (
    <AppContext.Provider
      value={{
        district,
        setDistrict,
        persona,
        setPersona,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        locationGranted,
        setLocationGranted,
        complaints,
        setComplaints,
        chatMessages,
        sendChatMessage,
        resetChat,
        welcomeOpen,
        setWelcomeOpen,
        dismissWelcome,
        voiceToast,
        triggerVoiceCapture
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
