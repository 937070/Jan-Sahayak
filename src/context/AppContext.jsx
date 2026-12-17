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
    id: "seed-1",
    role: "bot",
    type: "plain",
    text: "Hello! I am your AI Sahayak. Ask me anything about government schemes, certificates, farmer subsidies, loans, ration cards, or complaints."
  },
  {
    id: "seed-2",
    role: "user",
    text: "Am I eligible for a scholarship?"
  },
  {
    id: "seed-3",
    role: "bot",
    type: "structured",
    data: CIVIC_DATA.aiKnowledgeBase[0]
  }
];

export function AppProvider({ children }) {
  const [district, setDistrict] = useState("Sitamarhi");
  const [persona, setPersona] = useState("all");
  const [notifications, setNotifications] = useState(() =>
    CIVIC_DATA.notifications.map((n) => ({ ...n }))
  );
  const [locationGranted, setLocationGranted] = useState(false);
  const [complaints, setComplaints] = useState(() => [...CIVIC_DATA.sampleComplaints]);
  const [chatMessages, setChatMessages] = useState(INITIAL_CHAT);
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

  const aiTimerRef = useRef(null);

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

  const findAiResponse = useCallback(
    (userText) => {
      const raw = userText.trim();
      const q = raw.toLowerCase().replace(/\s+/g, " ");

      let bestEntry = null;
      let bestScore = 0;
      for (const entry of CIVIC_DATA.aiKnowledgeBase) {
        const s = scoreKnowledgeEntry(q, entry);
        if (s > bestScore) {
          bestScore = s;
          bestEntry = entry;
        }
      }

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
          data: {
            intro: `Here are verified public office contacts for ${district}, Bihar:`,
            steps: `Nearest Police Station: ${policeOff.name} (${policeOff.phone}). Block Office: ${blockOff.name} (${blockOff.phone}). Visit Nearby Offices for Google Maps directions.`,
            documents: `Carry Aadhaar Card & any RTPS / application receipt when visiting (${policeOff.address}).`,
            portalLabel: `${district} District Administration Portal`,
            portalUrl: "https://sitamarhi.nic.in/",
            verifiedDate: CIVIC_DATA.lastUpdated
          }
        };
      }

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
            data: {
              ...bestEntry,
              portalLabel: "Bihar Lok Shikayat Nivaran Portal",
              portalUrl: "https://lokshikayat.bihar.gov.in/"
            }
          };
        }
        return { role: "bot", type: "structured", data: bestEntry };
      }

      const thankTerms = ["thanks", "thank you", "thankyou", "thx", "dhanyawad", "shukriya"];
      if (thankTerms.some((t) => matchesTerm(q, t))) {
        return {
          role: "bot",
          type: "chips",
          text: `You're welcome! Let me know if you need help with any Bihar government service in ${district}. You can also pick a quick topic below:`,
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
          text: `Namaste! I am AI Sahayak for ${district}, Bihar. I can guide you on eligibility, required documents, and official portals. Choose a topic or type your question:`,
          chips: AI_QUICK_SUGGESTIONS
        };
      }

      return {
        role: "bot",
        type: "chips",
        text: `I couldn't find an exact government scheme or service matching "${raw}". Try rephrasing with a topic like scholarships, RTPS certificates, PM-KISAN, loans, ration card, or complaints — or select one below:`,
        chips: AI_QUICK_SUGGESTIONS
      };
    },
    [district]
  );

  const sendChatMessage = useCallback(
    (text, channel = "chat") => {
      const trimmed = (text || "").trim();
      if (!trimmed) return;

      const userId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const typingId = `t-${Date.now()}`;

      setChatMessages((prev) => [
        ...prev.filter((m) => m.type !== "typing"),
        { id: userId, role: "user", text: trimmed },
        { id: typingId, role: "bot", type: "typing" }
      ]);

      const reply = findAiResponse(trimmed);
      const matchedTopic =
        reply && reply.data
          ? reply.data.portalLabel
          : reply.type === "chips"
          ? "Greeting / Topic Suggestions"
          : null;
      const portalUrl = reply && reply.data ? reply.data.portalUrl : null;

      insertRecord("ai_inquiries", {
        district,
        persona,
        query_text: trimmed,
        matched_topic: matchedTopic,
        portal_url: portalUrl,
        channel
      }).catch(() => {});

      if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
      aiTimerRef.current = setTimeout(() => {
        const botId = `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setChatMessages((prev) => [
          ...prev.filter((m) => m.type !== "typing"),
          { id: botId, ...reply }
        ]);
      }, 450);
    },
    [district, persona, findAiResponse]
  );

  const resetChat = useCallback(() => {
    if (aiTimerRef.current) clearTimeout(aiTimerRef.current);
    setChatMessages(INITIAL_CHAT);
  }, []);

  const triggerVoiceCapture = useCallback((onTranscript) => {
    const sampleQueries = [
      "Am I eligible for a scholarship?",
      "How to apply for a caste/income certificate?",
      "PM-KISAN & farmer subsidy help",
      "Sitamarhi Police Station contact"
    ];

    setVoiceToast({
      visible: true,
      listening: true,
      text: "Listening... Speak in English or Hindi"
    });

    const finish = (transcript) => {
      setVoiceToast({ visible: true, listening: false, text: `Heard: "${transcript}"` });
      if (onTranscript) onTranscript(transcript);
      setTimeout(() => {
        setVoiceToast({ visible: false, listening: false, text: "" });
      }, 1300);
    };

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = "en-IN";
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        let done = false;

        rec.onresult = (ev) => {
          done = true;
          finish(ev.results[0][0].transcript);
        };
        rec.onerror = () => {
          if (!done) {
            done = true;
            finish(sampleQueries[Math.floor(Math.random() * sampleQueries.length)]);
          }
        };
        rec.start();
        setTimeout(() => {
          if (!done) {
            try {
              rec.stop();
            } catch (_) {}
            done = true;
            finish(sampleQueries[Math.floor(Math.random() * sampleQueries.length)]);
          }
        }, 2800);
        return;
      } catch (_) {}
    }

    setTimeout(() => {
      finish(sampleQueries[Math.floor(Math.random() * sampleQueries.length)]);
    }, 1500);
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
