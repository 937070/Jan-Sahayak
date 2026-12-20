import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CIVIC_DATA } from "../data/civicData";
import { useApp, getDistrictOffices, getGoogleMapsUrl } from "../context/AppContext";
import { supabase } from "../lib/supabase";

const PERSONA_PILLS = [
  { id: "all", label: "✨ All Citizens" },
  { id: "Students", label: "🎓 Students" },
  { id: "Farmers", label: "🌾 Farmers" },
  { id: "Common People", label: "👥 Common People" },
  { id: "Business", label: "🏪 Business" }
];

export default function HomePage() {
  const {
    district,
    setDistrict,
    persona,
    setPersona,
    locationGranted,
    setLocationGranted,
    setWelcomeOpen,
    sendChatMessage,
    triggerVoiceCapture,
    voiceToast
  } = useApp();

  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [locating, setLocating] = useState(false);

  // Home Citizen Help & Inquiry Form
  const [inqName, setInqName] = useState("");
  const [inqMobile, setInqMobile] = useState("");
  const [inqTopic, setInqTopic] = useState("Scholarships & Student Credit Card");
  const [inqEmail, setInqEmail] = useState("");
  const [inqNotes, setInqNotes] = useState("");
  const [inqSaving, setInqSaving] = useState(false);
  const [inqResult, setInqResult] = useState(null);
  const [founderImgError, setFounderImgError] = useState(false);

  useEffect(() => {
    if (persona !== "all") {
      const idx = CIVIC_DATA.featuredBanners.findIndex((b) => b.persona === persona);
      if (idx >= 0) setFeaturedIndex(idx);
    }
  }, [persona]);

  useEffect(() => {
    const timer = setInterval(() => {
      setFeaturedIndex((prev) => (prev + 1) % CIVIC_DATA.featuredBanners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const currentFeatured = CIVIC_DATA.featuredBanners[featuredIndex];
  const featuredScheme = CIVIC_DATA.schemes.find((s) => s.id === currentFeatured.schemeId);
  const districtNames = Object.keys(CIVIC_DATA.districts);

  const q = searchQuery.trim().toLowerCase();
  const schemeMatches = q
    ? CIVIC_DATA.schemes
        .filter(
          (s) =>
            s.title.toLowerCase().includes(q) ||
            s.shortDesc.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : [];
  const officeMatches = q
    ? getDistrictOffices(district)
        .filter(
          (o) =>
            o.name.toLowerCase().includes(q) ||
            o.type.toLowerCase().includes(q) ||
            o.address.toLowerCase().includes(q)
        )
        .slice(0, 3)
    : [];

  const recommendedSchemes =
    persona === "all"
      ? CIVIC_DATA.schemes.slice(0, 4)
      : CIVIC_DATA.schemes.filter((s) => s.category === persona).slice(0, 4);

  const offices = getDistrictOffices(district);
  const nearestPolice = offices.find((o) => o.type === "Police Station") || offices[0];
  const nearestBlock = offices.find((o) => o.type === "Block Office") || offices[1] || offices[0];

  function handleAllowLocation() {
    setLocating(true);
    const done = () => {
      setLocating(false);
      setLocationGranted(true);
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(done, done, { timeout: 2000 });
    } else {
      done();
    }
  }

  function handleAskAiFromSearch(text) {
    setSearchOpen(false);
    sendChatMessage(text, "search");
    navigate("/ai-help");
  }

  async function handleInquirySubmit(e) {
    e.preventDefault();
    setInqSaving(true);
    setInqResult(null);

    const code = district.slice(0, 3).toUpperCase();
    const referenceId = `JS-${code}-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const submittedName = inqName.trim();

    try {
      const { error } = await supabase.from("scheme_inquiries").insert({
        reference_id: referenceId,
        full_name: submittedName,
        mobile_number: inqMobile.trim(),
        topic: inqTopic,
        email: inqEmail.trim() || null,
        message: inqNotes.trim(),
        district,
        status: "Received"
      });

      if (error) {
        throw new Error(error.message || "Unable to submit inquiry.");
      }

      setInqResult({
        ok: true,
        ref: referenceId,
        topic: inqTopic,
        name: submittedName
      });
      setInqName("");
      setInqMobile("");
      setInqEmail("");
      setInqNotes("");
    } catch (err) {
      setInqResult({
        ok: false,
        error:
          err?.message === "Failed to fetch"
            ? "Network error while connecting to the server. Please check your internet connection and try again."
            : err.message || "Could not save your inquiry. Please try again."
      });
    } finally {
      setInqSaving(false);
    }
  }

  return (
    <div className="page-container">
      {/* Hero Banner */}
      <div className="home-hero-card">
        <div className="home-hero-top">
          <div className="mobile-loc-row">
            <button
              className="mobile-loc-btn"
              type="button"
              onClick={() => {
                const next =
                  districtNames[(districtNames.indexOf(district) + 1) % districtNames.length];
                setDistrict(next);
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
              </svg>
              <span>{district}</span>
              <span aria-hidden="true">▾</span>
            </button>
            <button
              className="mobile-persona-pill"
              type="button"
              onClick={() => setWelcomeOpen(true)}
            >
              Profile: {persona === "all" ? "All" : persona}
            </button>
          </div>

          <div className="hero-headline-row">
            <div>
              <p className="hero-eyebrow">Digital India • Bihar Citizen Portal</p>
              <h1 className="hero-title">
                Welcome to Jan Sahayak <span aria-hidden="true">👋</span>
              </h1>
              <p className="hero-sub">
                Find schemes, documents and help you can trust — tailored for{" "}
                <strong>{district}</strong>.
              </p>
            </div>
            <div className="hero-motto-badge">
              <span className="motto-title">सरकार की सेवा, आपके साथ</span>
              <span className="motto-sub">Official links only • Verified</span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="search-bar-box" role="search">
            <svg
              className="search-icon"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="search"
              className="search-input"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(Boolean(e.target.value.trim()));
              }}
              onFocus={() => {
                if (searchQuery.trim()) setSearchOpen(true);
              }}
              placeholder="Ask anything about government services..."
              aria-label="Ask anything about government services"
            />
            <button
              className={`voice-btn ${voiceToast.listening ? "listening" : ""}`}
              type="button"
              title="Simulate voice search"
              aria-label="Voice search"
              onClick={() =>
                triggerVoiceCapture((text) => {
                  setSearchQuery(text);
                  setSearchOpen(true);
                })
              }
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z" />
              </svg>
            </button>
          </div>

          {searchOpen && q && (
            <div className="instant-search-dropdown">
              {schemeMatches.map((s) => (
                <div
                  key={s.id}
                  className="search-result-row"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(`/services/${s.id}`);
                  }}
                >
                  <div>
                    <strong>{s.title}</strong>
                    <div style={{ fontSize: "0.77rem", color: "var(--text-secondary)" }}>
                      {s.shortDesc}
                    </div>
                  </div>
                  <span className="search-result-meta">Scheme</span>
                </div>
              ))}
              {officeMatches.map((o) => (
                <div
                  key={o.id}
                  className="search-result-row"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate("/offices");
                  }}
                >
                  <div>
                    <strong>{o.name}</strong>
                    <div style={{ fontSize: "0.77rem", color: "var(--text-secondary)" }}>
                      {o.address}
                    </div>
                  </div>
                  <span className="search-result-meta">Office</span>
                </div>
              ))}
              <div
                className="search-result-row"
                onClick={() => handleAskAiFromSearch(searchQuery.trim())}
              >
                <div>
                  <strong>Ask AI Sahayak: &ldquo;{searchQuery.trim()}&rdquo;</strong>
                  <div style={{ fontSize: "0.77rem", color: "var(--text-secondary)" }}>
                    Get step-by-step guidance, required documents &amp; official portal
                  </div>
                </div>
                <span className="search-result-meta">Ask AI</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Persona Quick Filter Strip */}
      <div className="persona-strip-card">
        <div className="strip-header">
          <span className="strip-title">Quick Filter by Citizen Profile:</span>
          <button
            className="text-link-btn"
            type="button"
            onClick={() => setWelcomeOpen(true)}
          >
            Open Welcome Guide ↗
          </button>
        </div>
        <div className="persona-pills-row">
          {PERSONA_PILLS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`persona-pill ${persona === p.id ? "active" : ""}`}
              onClick={() => setPersona(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Highlight Banner Carousel */}
      <section className="featured-carousel-section" aria-label="Featured Schemes">
        <div className="featured-banner">
          <div>
            <span className="featured-badge">{currentFeatured.badge}</span>
            <h2>{currentFeatured.title}</h2>
            <p>{currentFeatured.subtitle}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
              <Link
                to={`/services/${currentFeatured.schemeId}`}
                className="featured-cta"
                style={{ textDecoration: "none" }}
              >
                {currentFeatured.ctaText}
              </Link>
              {featuredScheme && featuredScheme.portalUrl && (
                <a
                  href={featuredScheme.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-pill"
                  style={{ textDecoration: "none", background: "rgba(255,255,255,0.9)" }}
                >
                  Official Portal ↗
                </a>
              )}
            </div>
          </div>
          <div className="featured-art" aria-hidden="true">
            {currentFeatured.icon}
          </div>
        </div>
        <div className="carousel-controls">
          <div className="carousel-dots">
            {CIVIC_DATA.featuredBanners.map((b, i) => (
              <button
                key={b.id}
                type="button"
                className={`carousel-dot ${i === featuredIndex ? "active" : ""}`}
                aria-label={`Show ${b.title}`}
                onClick={() => setFeaturedIndex(i)}
              />
            ))}
          </div>
          <div className="carousel-arrows">
            <button
              type="button"
              className="mini-round-btn"
              aria-label="Previous featured scheme"
              onClick={() =>
                setFeaturedIndex(
                  (prev) =>
                    (prev - 1 + CIVIC_DATA.featuredBanners.length) %
                    CIVIC_DATA.featuredBanners.length
                )
              }
            >
              ‹
            </button>
            <button
              type="button"
              className="mini-round-btn"
              aria-label="Next featured scheme"
              onClick={() =>
                setFeaturedIndex((prev) => (prev + 1) % CIVIC_DATA.featuredBanners.length)
              }
            >
              ›
            </button>
          </div>
        </div>
      </section>

      {/* Quick Actions Grid (Direct Route Links) */}
      <section className="section-block">
        <div className="section-head">
          <h2>Quick Actions</h2>
          <Link to="/services" className="see-all-btn" style={{ textDecoration: "none" }}>
            See All →
          </Link>
        </div>
        <div className="quick-actions-grid">
          <Link to="/services" className="quick-action-card" style={{ textDecoration: "none" }}>
            <div className="qa-icon qa-green">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="13" y2="17" />
              </svg>
            </div>
            <div className="qa-text">
              <strong>Find a Scheme</strong>
              <span>Scholarships, Kisan, Pensions</span>
            </div>
          </Link>

          <Link
            to="/services/sch-certificates"
            className="quick-action-card"
            style={{ textDecoration: "none" }}
          >
            <div className="qa-icon qa-blue">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="9" cy="10" r="2" />
                <path d="M15 8h3" />
                <path d="M15 12h3" />
                <path d="M7 16h10" />
              </svg>
            </div>
            <div className="qa-text">
              <strong>Apply for Documents</strong>
              <span>Caste, Income, Residence, PAN</span>
            </div>
          </Link>

          <Link to="/complaints" className="quick-action-card" style={{ textDecoration: "none" }}>
            <div className="qa-icon qa-red">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <div className="qa-text">
              <strong>Register a Complaint</strong>
              <span>Police, Block, Ration, Seed Shop</span>
            </div>
          </Link>
        </div>
      </section>

      {/* Nearby Help Card */}
      <section className="section-block">
        <div className="section-head">
          <h2>Nearby Help</h2>
          <Link to="/offices" className="see-all-btn" style={{ textDecoration: "none" }}>
            All Offices →
          </Link>
        </div>
        <div className="nearby-help-card">
          {!locationGranted ? (
            <div className="nearby-prompt-state">
              <div className="nearby-prompt-info">
                <span className="sparkle-pin" aria-hidden="true">✦</span>
                <div>
                  <strong>Find Nearest Police Station &amp; Block Office</strong>
                  <p>
                    Allow location access to auto-fetch verified SHO, BDO, and District Help Desk
                    contacts in {district}.
                  </p>
                </div>
              </div>
              <button
                className="btn-primary-pill"
                type="button"
                onClick={handleAllowLocation}
              >
                {locating ? "Locating..." : "Allow"}
              </button>
            </div>
          ) : (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  flexWrap: "wrap"
                }}
              >
                <strong style={{ fontSize: "0.86rem", color: "var(--green-deep)" }}>
                  📍 Location active for {district}, Bihar
                </strong>
                <Link to="/offices" className="text-link-btn" style={{ textDecoration: "none" }}>
                  See all offices →
                </Link>
              </div>
              <div className="nearby-resolved-grid">
                {[nearestPolice, nearestBlock].filter(Boolean).map((o) => (
                  <div key={o.id} className="nearby-mini-office">
                    <div>
                      <strong>{o.name}</strong>
                      <span>
                        {o.distanceKm} away • {o.phone}
                      </span>
                    </div>
                    <a
                      className="btn-primary-pill"
                      href={getGoogleMapsUrl(o)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ padding: "7px 12px", fontSize: "0.76rem", textDecoration: "none" }}
                    >
                      Directions ↗
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Recommended Schemes Preview */}
      <section className="section-block">
        <div className="section-head">
          <h2>
            {persona === "all"
              ? "Recommended Schemes & Services"
              : `Recommended for ${persona}`}
          </h2>
          <Link to="/services" className="see-all-btn" style={{ textDecoration: "none" }}>
            Browse Directory →
          </Link>
        </div>
        <div className="schemes-grid">
          {recommendedSchemes.map((s) => (
            <article key={s.id} className="scheme-card">
              <div>
                <div className="scheme-card-top">
                  <div
                    className={`scheme-icon-box ${
                      s.category === "Common People" ? "cat-Common" : `cat-${s.category}`
                    }`}
                    aria-hidden="true"
                  >
                    {s.icon}
                  </div>
                  <div>
                    <h3 className="scheme-card-title">{s.title}</h3>
                    <p className="scheme-card-sub">{s.shortDesc}</p>
                  </div>
                </div>
                <div className="scheme-tags-row" style={{ marginTop: "10px" }}>
                  <span className="scheme-tag">{s.category}</span>
                  {s.tags.map((t) => (
                    <span key={t} className="scheme-tag">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="scheme-card-actions">
                <a
                  href={s.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="scheme-portal-pill"
                >
                  Official Portal ↗
                </a>
                <Link
                  to={`/services/${s.id}`}
                  className={s.ctaPrimary ? "btn-primary-pill" : "btn-outline-pill"}
                  style={{ textDecoration: "none" }}
                >
                  {s.ctaLabel}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Citizen Help & Scheme Inquiry Form */}
      <section className="section-block" aria-labelledby="citizenInquiryHeading">
        <div className="section-head">
          <h2 id="citizenInquiryHeading">Citizen Help &amp; Scheme Inquiry</h2>
          <span className="scheme-verified-mini">✓ Saved directly to District Help Desk</span>
        </div>
        <div className="complaint-workspace-panel">
          <form className="form-grid" onSubmit={handleInquirySubmit}>
            <div className="form-field">
              <label htmlFor="inqName">Full Name *</label>
              <input
                id="inqName"
                type="text"
                required
                value={inqName}
                onChange={(e) => setInqName(e.target.value)}
                placeholder="e.g. Priya Kumari"
              />
            </div>
            <div className="form-field">
              <label htmlFor="inqMobile">Mobile Number *</label>
              <input
                id="inqMobile"
                type="tel"
                required
                pattern="[0-9]{10}"
                maxLength={10}
                value={inqMobile}
                onChange={(e) => setInqMobile(e.target.value)}
                placeholder="10-digit mobile number"
              />
            </div>
            <div className="form-field">
              <label htmlFor="inqTopic">Service / Scheme Topic *</label>
              <select
                id="inqTopic"
                value={inqTopic}
                onChange={(e) => setInqTopic(e.target.value)}
              >
                <option value="Scholarships & Student Credit Card">
                  Scholarships &amp; Student Credit Card
                </option>
                <option value="Caste / Income / Residence Certificate (RTPS)">
                  Caste / Income / Residence Certificate (RTPS)
                </option>
                <option value="PM-KISAN & Farmer Subsidy">PM-KISAN &amp; Farmer Subsidy</option>
                <option value="Business Loan / Mudra / Udyam">
                  Business Loan / Mudra / Udyam
                </option>
                <option value="Pension / Ration Card / Welfare">
                  Pension / Ration Card / Welfare
                </option>
                <option value="Other Government Service Inquiry">
                  Other Government Service Inquiry
                </option>
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="inqEmail">Email Address (Optional)</label>
              <input
                id="inqEmail"
                type="email"
                value={inqEmail}
                onChange={(e) => setInqEmail(e.target.value)}
                placeholder="citizen@example.com"
              />
            </div>
            <div className="form-field full-span">
              <label htmlFor="inqNotes">Your Question or Assistance Needed *</label>
              <textarea
                id="inqNotes"
                rows="2"
                required
                value={inqNotes}
                onChange={(e) => setInqNotes(e.target.value)}
                placeholder="Describe what document, eligibility check, or scheme help you need..."
              />
            </div>
            <div
              className="form-field full-span"
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px"
              }}
            >
              <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                District: <strong>{district}</strong> • Instant Reference ID
              </span>
              <button type="submit" className="btn-primary-pill" disabled={inqSaving}>
                {inqSaving ? "Saving..." : "Submit Inquiry"}
              </button>
            </div>
          </form>

          {inqResult && (
            <div className="tracking-ticket-card" style={{ marginTop: "12px" }}>
              {inqResult.ok ? (
                <>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "6px"
                    }}
                  >
                    <strong>✓ Inquiry Saved to Supabase Backend</strong>
                    <span className="step-status-pill">Assigned to {district} Help Desk</span>
                  </div>
                  <div className="tracking-id-box">
                    <span>Inquiry Ref: {inqResult.ref}</span>
                    <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-sans)" }}>
                      {inqResult.topic}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                    Thank you, <strong>{inqResult.name}</strong>. Your inquiry has been recorded.
                  </p>
                </>
              ) : (
                <p
                  style={{
                    margin: 0,
                    color: "var(--danger-text)",
                    fontWeight: 700,
                    fontSize: "0.84rem"
                  }}
                >
                  Could not save inquiry: {inqResult.error}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Meet the Founder */}
      <section className="section-block" aria-labelledby="meetFounderHeading">
        <div className="section-head">
          <h2 id="meetFounderHeading">Meet the Founder</h2>
          <span className="founder-eyebrow-pill">Built for Bihar</span>
        </div>
        <article className="founder-card">
          <div className="founder-photo-wrap">
            <div className="founder-photo-frame">
              {!founderImgError ? (
                <img
                  src="/founder.jpg"
                  alt="Sameer Kumar, Founder & Developer of Jan Sahayak"
                  className="founder-photo"
                  loading="lazy"
                  onError={() => setFounderImgError(true)}
                />
              ) : (
                <div
                  className="founder-photo-fallback"
                  role="img"
                  aria-label="Sameer Kumar initials"
                >
                  SK
                </div>
              )}
            </div>
          </div>
          <div className="founder-content">
            <span className="founder-role-badge">Founder &amp; Developer, Jan Sahayak</span>
            <h3 className="founder-name">Sameer Kumar</h3>
            <p className="founder-background">
              B.Tech CSE Student, Sitamarhi Institute of Technology (SIT), Sitamarhi, Bihar
            </p>
            <p className="founder-bio">
              &ldquo;Built Jan Sahayak to make government schemes, official portals, and citizen
              guidance simple, accessible, and trustworthy for the people of Bihar.&rdquo;
            </p>
          </div>
        </article>
      </section>
    </div>
  );
}
