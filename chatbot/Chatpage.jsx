import React, { useState, useEffect, useRef } from "react";
import { jsPDF } from "jspdf";

const translations = {
  en: {
    title: "AI Chatbot",
    placeholder: "Type a message...",
    quickPlanting: "Planting Advice",
    quickWeather: "Weather Updates",
    quickCrop: "Crop Management",
    history: "History",
    downloadPdf: "Download Chat as PDF",
  },
  hi: {
    title: "एआई चैटबॉट",
    placeholder: "संदेश टाइप करें...",
    quickPlanting: "बुवाई की सलाह",
    quickWeather: "मौसम अपडेट",
    quickCrop: "फसल प्रबंधन",
    history: "इतिहास",
    downloadPdf: "चैट पीडीएफ के रूप में डाउनलोड करें",
  },
  mr: {
    title: "एआय चॅटबोट",
    placeholder: "संदेश टाका...",
    quickPlanting: "पेरणी सल्ला",
    quickWeather: "हवामान अपडेट",
    quickCrop: "पीक व्यवस्थापन",
    history: "इतिहास",
    downloadPdf: "चॅट पीडीएफ डाउनलोड करा",
  },
  te: {
    title: "ఏఐ చాట్‌బాట్",
    placeholder: "సందేశం టైప్ చేయండి...",
    quickPlanting: "పంటల సలహా",
    quickWeather: "హవామాన సమాచారం",
    quickCrop: "పంట నిర్వహణ",
    history: "చరిత్ర",
    downloadPdf: "చాట్ PDF డౌన్లోడ్ చేయండి",
  },
  gu: {
    title: "એઆઈ ચેટબોટ",
    placeholder: "સંદેશ લખો...",
    quickPlanting: "પાણી પાડવાની સલાહ",
    quickWeather: "હવામાન અપડેટ",
    quickCrop: "ફળોના વ્યવસ્થાપન",
    history: "ઈતિહાસ",
    downloadPdf: "ચેટ PDF ડાઉનલોડ કરો",
  },
};

const langCodeMap = { en: "en", hi: "hi", mr: "mr", te: "te", gu: "gu" };
const voiceLangMap = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
  te: "te-IN",
  gu: "gu-IN",
};

function Chatbot() {
  const [currentLanguage, setCurrentLanguage] = useState("en");
  const [chatLog, setChatLog] = useState([]);
  const [historyLog, setHistoryLog] = useState([]);
  const [currentHistory, setCurrentHistory] = useState(-1);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const inputRef = useRef(null);
  const chatboxRef = useRef(null);

  // Voice recognition setup
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Initialize speech recognition if available
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = voiceLangMap[currentLanguage] || "en-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setListening(true);

      recognition.onend = () => setListening(false);

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setListening(false);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.trim();
        if (transcript) {
          inputRef.current.value = transcript;
          sendMessage(transcript);
        }
      };

      recognitionRef.current = recognition;
    } else {
      recognitionRef.current = null;
    }
  }, [currentLanguage]);

  useEffect(() => {
    // Scroll chatbox to bottom on chatLog update
    if (chatboxRef.current) {
      chatboxRef.current.scrollTop = chatboxRef.current.scrollHeight;
    }
  }, [chatLog]);

  const toggleLangDropdown = () => {
    setLangDropdownOpen((open) => !open);
  };

  const selectLanguage = async (lang) => {
    setCurrentLanguage(lang);
    setLangDropdownOpen(false);

    // Translate existing chat messages if needed
    // For simplicity, skipping translation API here. Implement if needed.
  };

  const toggleSidebar = () => {
    setSidebarOpen((open) => !open);
  };

  const appendMessage = (text, sender, originalLang = currentLanguage) => {
    setChatLog((logs) => [
      ...logs,
      { text, sender, originalLang, originalText: text },
    ]);
  };

  const sendMessage = async (manualMessage) => {
    let message = manualMessage ?? inputRef.current.value.trim();
    if (!message) return;

    appendMessage(message, "user");

    if (!manualMessage) inputRef.current.value = "";

    let promptMessage = message;
    if (currentLanguage !== "en") {
      promptMessage = `Please respond in ${translations[currentLanguage].title}: ` + message;
    }

    try {
      const resp = await fetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: promptMessage,
          session_id: currentSessionId,
        }),
      });

      if (!resp.ok) throw new Error("Network response was not ok");

      const data = await resp.json();
      setCurrentSessionId(data.session_id || currentSessionId);
      appendMessage(data.reply, "bot");
    } catch {
      appendMessage("Error: cannot reach backend", "bot");
    }
  };

  const quickAsk = (topic) => {
    appendMessage(topic, "user");
    sendMessage(topic);
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    let y = 16;
    doc.setFontSize(12);

    chatLog.forEach(({ sender, text }) => {
      const prefix = sender === "user" ? "You: " : "Bot: ";
      const fullText = prefix + text;
      const splitText = doc.splitTextToSize(fullText, 180);
      doc.text(splitText, 10, y);
      y += splitText.length * 7;
      if (y > 270) {
        doc.addPage();
        y = 16;
      }
    });

    doc.save("chat_history.pdf");
  };

  const saveHistory = () => {
    if (chatLog.length === 0) return;
    const title = `Chat ${historyLog.length + 1} (${new Date().toLocaleTimeString()})`;
    setHistoryLog((hist) => [
      ...hist,
      { title, messages: [...chatLog], session_id: currentSessionId },
    ]);
  };

  const loadHistory = (index) => {
    const chat = historyLog[index];
    setCurrentHistory(index);
    setCurrentSessionId(chat.session_id);
    setChatLog(chat.messages);
    setSidebarOpen(false);
  };

  const newChat = () => {
    if (chatLog.length > 0) saveHistory();
    setChatLog([]);
    setCurrentHistory(-1);
    setCurrentSessionId(null);
    setSidebarOpen(false);
  };

  const startStopVoice = () => {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  // Render UI
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", minHeight: "98vh", background: "#f7f6f3", fontFamily: "'Inter', Arial, sans-serif" }}>
      {/* Sidebar */}
      <div
        style={{
          background: "#e2efe4",
          borderRadius: "24px 0 0 24px",
          paddingTop: 36,
          minWidth: 220,
          maxWidth: 250,
          minHeight: 580,
          marginTop: 56,
          boxShadow: "0 4px 18px rgba(30,80,51,0.11)",
          display: sidebarOpen ? "flex" : "none",
          flexDirection: "column",
          alignItems: "center",
          position: "relative",
          transition: "transform 0.3s",
          transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
          pointerEvents: sidebarOpen ? "auto" : "none",
          userSelect: sidebarOpen ? "auto" : "none",
          zIndex: 10,
        }}
      >
        <div style={{
          width: "90%",
          paddingBottom: 18,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: "#2e4a35",
          fontWeight: 700,
          fontSize: "1.15rem",
          borderBottom: "2px solid #258051",
          marginBottom: 12,
        }}>
          Chat History
          <button
            style={{
              background: "none",
              border: "none",
              color: "#1a452b",
              fontSize: "1.34rem",
              cursor: "pointer",
              fontWeight: 700,
              lineHeight: 1,
            }}
            title="Close History"
            onClick={toggleSidebar}
          >
            &times;
          </button>
        </div>
        <ul style={{
          width: "90%",
          listStyle: "none",
          padding: 0,
          margin: 0,
          flexGrow: 1,
          overflowY: "auto",
        }}>
          {historyLog.map((chat, idx) => (
            <li
              key={idx}
              style={{
                fontSize: "1.02rem",
                color: "#197355",
                background: idx === currentHistory ? "#bce2c9" : "#f1f8f4",
                borderRadius: 12,
                padding: "10px 13px",
                margin: "8px 0",
                cursor: "pointer",
                border: "none",
                textAlign: "left",
              }}
              onClick={() => loadHistory(idx)}
            >
              {chat.title}
            </li>
          ))}
        </ul>
        <button
          onClick={newChat}
          style={{
            background: "#258051",
            border: "none",
            color: "#fff",
            fontSize: "1.1rem",
            fontWeight: 600,
            borderRadius: 20,
            padding: "10px 22px",
            margin: "18px 0 20px 0",
            cursor: "pointer",
            width: "90%",
            transition: "background 0.15s",
          }}
          onMouseOver={(e) => (e.currentTarget.style.background = "#1e6a3d")}
          onMouseOut={(e) => (e.currentTarget.style.background = "#258051")}
        >
          + New Chat
        </button>
      </div>
      {/* Main container */}
      <div
        style={{
          background: "#fff",
          maxWidth: 500,
          minWidth: 360,
          marginTop: 56,
          borderRadius: 24,
          boxShadow: "0 4px 24px rgba(40,50,60,0.07), 0 2px 8px rgba(0,0,0,0.027)",
          minHeight: 600,
          paddingBottom: 24,
          position: "relative",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            padding: "30px 28px 12px 32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{ fontSize: "1.36rem", fontWeight: 700, margin: 0, color: "#233c2f" }}
          >
            {translations[currentLanguage].title}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 14, position: "relative" }}>
            <button
              onClick={toggleSidebar}
              title="Chat History"
              style={{
                background: "#218247",
                border: "2px solid #124d33",
                borderRadius: 10,
                color: "white",
                padding: "7px 17px 7px 8px",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 0.95 + "rem",
                display: "flex",
                alignItems: "center",
                gap: 6,
                transition: "background 0.14s",
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = "#1e6a3d")}
              onMouseOut={(e) => (e.currentTarget.style.background = "#218247")}
            >
              History
            </button>
            {/* Language dropdown */}
            <div style={{ position: "relative", display: "inline-block" }}>
              <button
                onClick={toggleLangDropdown}
                aria-haspopup="true"
                aria-expanded={langDropdownOpen}
                style={{
                  background: "transparent",
                  border: "1.5px solid #258051",
                  color: "#258051",
                  borderRadius: 12,
                  padding: "6px 12px",
                  cursor: "pointer",
                  fontWeight: 600,
                  userSelect: "none",
                }}
              >
                {currentLanguage === "en"
                  ? "English"
                  : currentLanguage === "hi"
                  ? "हिंदी"
                  : currentLanguage === "mr"
                  ? "मराठी"
                  : currentLanguage === "te"
                  ? "తెలుగు"
                  : "ગુજરાતી"}{" "}
                ▼
              </button>
              {langDropdownOpen && (
                <ul
                  role="menu"
                  aria-label="Select language"
                  style={{
                    position: "absolute",
                    top: "110%",
                    left: 0,
                    background: "white",
                    border: "1px solid #258051",
                    borderRadius: 8,
                    padding: 0,
                    margin: 0,
                    listStyle: "none",
                    width: 160,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    maxHeight: 200,
                    overflowY: "auto",
                    zIndex: 100,
                    fontFamily: "'Inter', Arial, sans-serif",
                  }}
                >
                  {Object.entries(translations).map(([lang, trans]) => (
                    <li
                      key={lang}
                      className="lang-item"
                      data-lang={lang}
                      role="menuitem"
                      onClick={() => selectLanguage(lang)}
                      style={{
                        padding: "10px 14px",
                        cursor: "pointer",
                        color: "#258051",
                        borderBottom: "1px solid #eee",
                        userSelect: "none",
                        transition: "background-color 0.3s",
                        backgroundColor: lang === currentLanguage ? "#e2efe4" : "white",
                      }}
                    >
                      {trans.title}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
        {/* Chatbox */}
        <div
          id="chatbox"
          ref={chatboxRef}
          style={{
            minHeight: 310,
            maxHeight: 350,
            overflowY: "auto",
            padding: "2px 18px",
            display: "flex",
            flexDirection: "column",
            gap: 13,
            marginBottom: 13,
          }}
        >
          {chatLog.map(({ text, sender }, idx) => (
            <div
              key={idx}
              className={`msg-row ${sender}`}
              style={{
                display: "flex",
                gap: 10,
                alignItems: "flex-end",
                marginBottom: 1,
                justifyContent: sender === "user" ? "flex-end" : "flex-start",
              }}
            >
              {(sender === "bot") && (
                <span
                  className="avatar bot"
                  style={{
                    width: 37,
                    height: 37,
                    borderRadius: "50%",
                    background: "#fff8e7",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                  aria-label="Bot avatar"
                >
                  🤖
                </span>
              )}
              <div
                className={`bubble ${sender}`}
                style={{
                  maxWidth: "72%",
                  padding: "13px 18px",
                  borderRadius: 17,
                  fontSize: "1rem",
                  lineHeight: 1.43,
                  marginBottom: 2,
                  boxShadow: "0px 1.5px 8px rgba(80,88,95,0.03)",
                  whiteSpace: "pre-line",
                  backgroundColor: sender === "user" ? "#e2efe4" : "#fff8e7",
                  color: sender === "user" ? "#22322e" : "#342b13",
                  borderBottomRightRadius: sender === "user" ? 7 : 17,
                  borderBottomLeftRadius: sender === "bot" ? 7 : 17,
                }}
              >
                {text}
              </div>
              {(sender === "user") && (
                <span
                  className="avatar user"
                  style={{
                    width: 37,
                    height: 37,
                    borderRadius: "50%",
                    background: "#e2efe4",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                  aria-label="User avatar"
                >
                  🙂
                </span>
              )}
            </div>
          ))}
        </div>
        {/* Quick actions */}
        <div
          className="quick-actions"
          style={{ display: "flex", justifyContent: "space-around", margin: "15px 24px 8px 24px", gap: 10 }}
        >
          <button
            onClick={() => quickAsk("Planting advice")}
            style={{
              background: "#e2efe4",
              border: "none",
              borderRadius: 14,
              padding: "10px 14px",
              fontFamily: "'Inter', Arial, sans-serif",
              fontSize: ".99rem",
              fontWeight: 600,
              color: "#258051",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 7,
              boxShadow: "0px 1.5px 6px rgba(80,88,95,0.04)",
            }}
          >
            {translations[currentLanguage].quickPlanting}
          </button>
          <button
            onClick={() => quickAsk("Weather updates")}
            style={{
              background: "#e2efe4",
              border: "none",
              borderRadius: 14,
              padding: "10px 14px",
              fontFamily: "'Inter', Arial, sans-serif",
              fontSize: ".99rem",
              fontWeight: 600,
              color: "#258051",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 7,
              boxShadow: "0px 1.5px 6px rgba(80,88,95,0.04)",
            }}
          >
            {translations[currentLanguage].quickWeather}
          </button>
          <button
            onClick={() => quickAsk("Crop management")}
            style={{
              background: "#e2efe4",
              border: "none",
              borderRadius: 14,
              padding: "10px 14px",
              fontFamily: "'Inter', Arial, sans-serif",
              fontSize: ".99rem",
              fontWeight: 600,
              color: "#258051",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 7,
              boxShadow: "0px 1.5px 6px rgba(80,88,95,0.04)",
            }}
          >
            {translations[currentLanguage].quickCrop}
          </button>
        </div>
        {/* Input Row */}
        <div
          className="input-row"
          style={{ display: "flex", alignItems: "center", padding: "16px 20px 0 20px", gap: 10 }}
        >
          <input
            type="text"
            ref={inputRef}
            placeholder={translations[currentLanguage].placeholder}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
            style={{
              flex: 1,
              padding: "11px 16px",
              border: "none",
              borderRadius: 16,
              boxShadow: "0 1.5px 6px #eee",
              fontSize: "1rem",
              outline: "none",
              background: "#f6f6f6",
            }}
            autoComplete="off"
          />
          <button
            className="send-btn"
            onClick={() => sendMessage()}
            title="Send"
            style={{
              background: "#258051",
              color: "white",
              border: "none",
              borderRadius: "50%",
              width: 44,
              height: 44,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: "1.3rem",
              transition: "background 0.14s",
            }}
            onMouseOver={(e) => (e.currentTarget.style.background = "#23654c")}
            onMouseOut={(e) => (e.currentTarget.style.background = "#258051")}
          >
            &#10148;
          </button>
          <button
            id="voiceBtn"
            title="Speak"
            aria-label="Voice input"
            onClick={startStopVoice}
            className={listening ? "voice-btn listening" : "voice-btn"}
            style={{
              background: listening ? "#e24a4a" : "#4a90e2",
              color: "white",
              border: "none",
              borderRadius: "50%",
              width: 44,
              height: 44,
              cursor: "pointer",
              fontSize: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginLeft: 8,
              transition: "background 0.2s",
              userSelect: "none",
            }}
          >
            &#127908;
          </button>
        </div>
        <button
          className="download-pdf"
          onClick={downloadPDF}
          style={{
            margin: "13px 24px 0 24px",
            padding: "15px 0 14px 0",
            width: "90%",
            fontSize: "1.05rem",
            fontWeight: 600,
            color: "white",
            backgroundColor: "#218247",
            border: "none",
            borderRadius: 19,
            cursor: "pointer",
            transition: "background-color 0.15s",
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#12603a")}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#218247")}
        >
          {translations[currentLanguage].downloadPdf}
        </button>
      </div>
    </div>
  );
}

export default Chatbot;
