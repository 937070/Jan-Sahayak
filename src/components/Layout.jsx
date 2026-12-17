import React, { useEffect, useState, useRef } from "react";
import { NavLink, Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { CIVIC_DATA } from "../data/civicData";
import { useApp } from "../context/AppContext";

const PERSONA_ICONS = {
  all: "✨",
  Students: "🎓",
  Farmers: "🌾",
  "Common People": "👥",
  Business: "🏪"
};

export default function Layout() {
  const {
    district,
    setDistrict,
    persona,
    setPersona,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    welcomeOpen,
    setWelcomeOpen,
    dismissWelcome,
    voiceToast
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll to top on every route transition
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  // Close notification dropdown on outside click
  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("click", handleOutside);
    return () => document.removeEventListener("click", handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const districtNames = Object.keys(CIVIC_DATA.districts);

  function handleNotifClick(n) {
    markNotificationRead(n.id);
    setNotifOpen(false);
    if (n.schemeId) {
      navigate(`/services/${n.schemeId}`);
    } else if (n.targetView === "offices") {
      navigate("/offices");
    } else if (n.targetView === "complaints") {
      navigate("/complaints");
    } else {
      navigate("/services");
    }
  }

  return (
    <>
      <div className="tricolor-ribbon" aria-hidden="true">
        <span className="saffron"></span>
        <span className="white"></span>
        <span className="green"></span>
      </div>

      {/* Persistent Desktop/Tablet Header */}
      <header className="portal-header">
        <div className="portal-header-inner">
          <Link to="/" className="brand-lockup" style={{ textDecoration: "none" }} aria-label="Jan Sahayak Home">
            <div className="emblem-badge" aria-hidden="true">
              <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="18" cy="18" r="17" fill="#0B4F32" stroke="#D8B467" strokeWidth="1.5" />
                <path d="M18 7L22 11.5H14L18 7Z" fill="#F5E9D3" />
                <rect x="11" y="13" width="14" height="2" rx="1" fill="#F5E9D3" />
                <rect x="12.5" y="16.5" width="2" height="8" rx="0.8" fill="#FFFFFF" />
                <rect x="17" y="16.5" width="2" height="8" rx="0.8" fill="#FFFFFF" />
                <rect x="21.5" y="16.5" width="2" height="8" rx="0.8" fill="#FFFFFF" />
                <rect x="9.5" y="25.5" width="17" height="2.5" rx="1" fill="#D8B467" />
              </svg>
            </div>
            <div className="brand-text">
              <div className="brand-title-row">
                <span className="brand-name">JAN SAHAYAK</span>
                <span className="brand-hindi">जन सहायक</span>
              </div>
              <span className="brand-tagline">Government services, made simple</span>
            </div>
          </Link>

          {/* Desktop Primary Navigation */}
          <nav className="desktop-nav" aria-label="Primary Navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-pill ${isActive ? "active" : ""}`}>
              <span className="nav-icon" aria-hidden="true">🏠</span>
              <span>Home</span>
            </NavLink>
            <NavLink to="/ai-help" className={({ isActive }) => `nav-pill ${isActive ? "active" : ""}`}>
              <span className="nav-icon" aria-hidden="true">🤖</span>
              <span>AI Help</span>
            </NavLink>
            <NavLink to="/services" className={({ isActive }) => `nav-pill ${isActive ? "active" : ""}`}>
              <span className="nav-icon" aria-hidden="true">📋</span>
              <span>Schemes &amp; Services</span>
            </NavLink>
            <NavLink to="/complaints" className={({ isActive }) => `nav-pill ${isActive ? "active" : ""}`}>
              <span className="nav-icon" aria-hidden="true">📣</span>
              <span>Complaint Center</span>
            </NavLink>
            <NavLink to="/offices" className={({ isActive }) => `nav-pill ${isActive ? "active" : ""}`}>
              <span className="nav-icon" aria-hidden="true">📍</span>
              <span>Nearby Offices</span>
            </NavLink>
          </nav>

          {/* Header Right Controls */}
          <div className="header-controls">
            <div className="location-pill-wrap">
              <label htmlFor="districtSelect" className="sr-only">
                Select Bihar District
              </label>
              <span className="loc-pin" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
                </svg>
              </span>
              <select
                id="districtSelect"
                className="district-select"
                aria-label="Select District"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              >
                {districtNames.map((name) => (
                  <option key={name} value={name}>
                    {name}, Bihar
                  </option>
                ))}
              </select>
            </div>

            <button
              id="personaSwitchBtn"
              className="persona-chip-btn"
              title="Switch citizen profile"
              type="button"
              onClick={() => setWelcomeOpen(true)}
            >
              <span>{PERSONA_ICONS[persona] || "👤"}</span>
              <span>{persona === "all" ? "All Citizens" : persona}</span>
            </button>

            <div className="notif-wrapper" ref={notifRef}>
              <button
                id="notifBellBtn"
                className="icon-circle-btn"
                aria-label="Notifications"
                aria-expanded={notifOpen}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setNotifOpen((prev) => !prev);
                }}
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unreadCount > 0 && <span className="notif-dot">{unreadCount}</span>}
              </button>

              {notifOpen && (
                <div className="notif-dropdown" role="region" aria-label="Citizen Alerts">
                  <div className="notif-header">
                    <strong>Civic Alerts &amp; Deadlines</strong>
                    <button className="text-btn" type="button" onClick={markAllNotificationsRead}>
                      Mark all read
                    </button>
                  </div>
                  <ul className="notif-list">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className={`notif-item ${n.unread ? "unread" : ""}`}
                        onClick={() => handleNotifClick(n)}
                      >
                        <strong>{n.title}</strong>
                        <div>{n.detail}</div>
                        <span>{n.time}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="portal-shell-multipage">
        <main className="main-stage">
          {/* Mobile/Tablet Quick Section Bar */}
          <nav className="mobile-quick-tabs" aria-label="Quick Section Switcher">
            <NavLink to="/" end className={({ isActive }) => `mq-pill ${isActive ? "active" : ""}`}>
              🏠 Home
            </NavLink>
            <NavLink to="/ai-help" className={({ isActive }) => `mq-pill ${isActive ? "active" : ""}`}>
              🤖 AI Help
            </NavLink>
            <NavLink to="/services" className={({ isActive }) => `mq-pill ${isActive ? "active" : ""}`}>
              📋 Schemes
            </NavLink>
            <NavLink to="/complaints" className={({ isActive }) => `mq-pill ${isActive ? "active" : ""}`}>
              📣 Complaints
            </NavLink>
            <NavLink to="/offices" className={({ isActive }) => `mq-pill ${isActive ? "active" : ""}`}>
              📍 Offices
            </NavLink>
          </nav>

          <Outlet />

          {/* Trust & Civic Footer */}
          <footer className="portal-footer">
            <div className="footer-top">
              <div className="footer-brand">
                <strong>JAN SAHAYAK (जन सहायक)</strong>
                <span>Sarkar ki Seva, Aapke Saath • Citizen Assistance Portal for Bihar</span>
              </div>
              <div className="trust-badges-row">
                <span className="trust-pill">✓ Official links only</span>
                <span className="trust-pill">✓ Source checked</span>
                <span className="trust-pill">✓ Data last updated: {CIVIC_DATA.lastUpdated}</span>
              </div>
            </div>
            <p className="footer-disclaimer">
              All external action links direct to official Government of Bihar (<code>serviceonline.bihar.gov.in</code>,{" "}
              <code>lokshikayat.bihar.gov.in</code>) and Government of India portals.
            </p>
          </footer>
        </main>
      </div>

      {/* Mobile Sticky Bottom Navigation Bar (Home, AI Help, Services) */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        <NavLink to="/" end className={({ isActive }) => `bottom-nav-item ${isActive ? "active" : ""}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
          </svg>
          <span>Home</span>
        </NavLink>
        <NavLink to="/ai-help" className={({ isActive }) => `bottom-nav-item ${isActive ? "active" : ""}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="8" width="18" height="11" rx="4" />
            <circle cx="9" cy="13.5" r="1.2" fill="currentColor" />
            <circle cx="15" cy="13.5" r="1.2" fill="currentColor" />
            <path d="M12 3v5" />
            <circle cx="12" cy="3" r="1" />
          </svg>
          <span>AI Help</span>
        </NavLink>
        <NavLink
          to="/services"
          className={({ isActive }) =>
            `bottom-nav-item ${
              isActive ||
              location.pathname.startsWith("/complaints") ||
              location.pathname.startsWith("/offices")
                ? "active"
                : ""
            }`
          }
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z" />
          </svg>
          <span>Services</span>
        </NavLink>
      </nav>

      {/* Welcome & Persona Onboarding Modal */}
      {welcomeOpen && (
        <div
          id="welcomeModal"
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcomeModalTitle"
          onClick={(e) => {
            if (e.target.id === "welcomeModal") dismissWelcome();
          }}
        >
          <div className="modal-card welcome-modal-card">
            <button
              className="modal-close-btn"
              type="button"
              aria-label="Close welcome modal"
              onClick={dismissWelcome}
            >
              ✕
            </button>
            <div className="welcome-top-curve">
              <div className="welcome-emblem-row">
                <span className="satyamev-text">सत्यमेव जयते • Digital India</span>
              </div>
              <div className="welcome-dome-icon" aria-hidden="true">
                🏛️
              </div>
              <h2 id="welcomeModalTitle">JAN SAHAYAK</h2>
              <p className="welcome-subtitle">Government services, made simple</p>
              <p className="welcome-tagline-pill">Find schemes, documents and help you can trust</p>
            </div>

            <div className="welcome-body">
              <p className="welcome-instruction">
                Choose your profile to personalize schemes, documents &amp; assistance for{" "}
                <strong>{district}</strong>:
              </p>
              <div className="persona-grid-2x2">
                <button
                  className="persona-tile tile-students"
                  type="button"
                  onClick={() => {
                    setPersona("Students");
                    dismissWelcome();
                  }}
                >
                  <span className="tile-icon">🎓</span>
                  <strong>Students</strong>
                  <small>Scholarships, Credit Card, Startups</small>
                </button>
                <button
                  className="persona-tile tile-farmers"
                  type="button"
                  onClick={() => {
                    setPersona("Farmers");
                    dismissWelcome();
                  }}
                >
                  <span className="tile-icon">🌾</span>
                  <strong>Farmers</strong>
                  <small>PM-KISAN, Subsidies, Crop Help</small>
                </button>
                <button
                  className="persona-tile tile-common"
                  type="button"
                  onClick={() => {
                    setPersona("Common People");
                    dismissWelcome();
                  }}
                >
                  <span className="tile-icon">👥</span>
                  <strong>Common People</strong>
                  <small>Certificates, Pension, Ration</small>
                </button>
                <button
                  className="persona-tile tile-business"
                  type="button"
                  onClick={() => {
                    setPersona("Business");
                    dismissWelcome();
                  }}
                >
                  <span className="tile-icon">🏪</span>
                  <strong>Business</strong>
                  <small>Mudra Loans, MSME &amp; Startups</small>
                </button>
              </div>

              <div className="welcome-footer-actions">
                <button
                  className="btn-link-muted"
                  type="button"
                  onClick={() => {
                    setPersona("all");
                    dismissWelcome();
                  }}
                >
                  Explore all categories without filtering →
                </button>
              </div>
            </div>

            <div className="welcome-bottom-bar">
              <span>✓ Official links only</span>
              <span>•</span>
              <span>✓ Source checked</span>
            </div>
          </div>
        </div>
      )}

      {/* Voice Listening Overlay Toast */}
      {voiceToast.visible && (
        <div id="voiceToast" className="voice-toast" role="status" aria-live="polite">
          <div className="voice-waves" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
          <span>{voiceToast.text}</span>
        </div>
      )}
    </>
  );
}
