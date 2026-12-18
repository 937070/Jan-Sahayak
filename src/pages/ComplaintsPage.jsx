import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CIVIC_DATA } from "../data/civicData";
import { useApp } from "../context/AppContext";

export default function ComplaintsPage() {
  const { district } = useApp();
  const [selectedCat, setSelectedCat] = useState(CIVIC_DATA.complaintCategories[0]);
  const [activeStep, setActiveStep] = useState(2);
  const [escalateOpen, setEscalateOpen] = useState(false);

  const districtInfo = CIVIC_DATA.districts[district] || CIVIC_DATA.districts.Sitamarhi;

  const stepItems = [
    { num: 1, label: "Choose Issue" },
    { num: 2, label: "Select Department" },
    { num: 3, label: "Submit on Portal" },
    { num: 4, label: "Track Status" }
  ];

  return (
    <div className="page-container">
      <div className="view-banner-header">
        <div className="view-header-left">
          <Link to="/" className="back-btn" aria-label="Back to Home" style={{ textDecoration: "none" }}>
            ←
          </Link>
          <div>
            <h1>Complaint Center</h1>
            <p>Official step-by-step complaint guidance &amp; verified government portals for {district}</p>
          </div>
        </div>
        <a
          href={selectedCat.trackingUrl || selectedCat.portalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline-light"
          style={{ textDecoration: "none" }}
          onClick={() => setActiveStep(4)}
        >
          Track Status on Official Portal ↗
        </a>
      </div>

      {/* 4-Step Visual Complaint Process Bar */}
      <div className="stepper-card">
        <div className="stepper-label-row">
          <strong>Complaint Process</strong>
          <span className="step-status-pill">Step {activeStep} of 4</span>
        </div>
        <div className="stepper-track">
          {stepItems.map((item, idx) => (
            <React.Fragment key={item.num}>
              <button
                type="button"
                className={`step-item step-item-btn ${activeStep === item.num ? "active" : ""} ${
                  activeStep > item.num ? "completed" : ""
                }`}
                onClick={() => setActiveStep(item.num)}
              >
                <div className="step-circle">{item.num}</div>
                <span>{item.label}</span>
              </button>
              {idx < stepItems.length - 1 && <div className="step-line" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="complaints-layout">
        {/* Left Column: Issue Category Selector */}
        <div className="complaint-categories-panel">
          <h3>Select Issue Category</h3>
          <div className="category-list">
            {CIVIC_DATA.complaintCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`category-row-btn ${selectedCat.id === cat.id ? "selected" : ""}`}
                onClick={() => {
                  setSelectedCat(cat);
                  setActiveStep(2);
                }}
              >
                <div className="cat-row-left">
                  <span className="cat-row-icon" aria-hidden="true">
                    {cat.icon}
                  </span>
                  <div>
                    <strong>{cat.title}</strong>
                    <small>{cat.subtitle}</small>
                  </div>
                </div>
                <span aria-hidden="true">›</span>
              </button>
            ))}
          </div>

          <div className="complaint-portal-actions">
            <a
              className="btn-primary-full"
              href={selectedCat.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                justifyContent: "center",
                alignItems: "center",
                textDecoration: "none"
              }}
              onClick={() => setActiveStep(3)}
            >
              Go to Official Portal →
            </a>
            <button
              className="escalate-link-btn"
              type="button"
              onClick={() => setEscalateOpen(true)}
            >
              What if not resolved? (Escalation Guide)
            </button>
          </div>
        </div>

        {/* Right Column: Official Complaint Guide & Portal Card */}
        <section className="complaint-workspace-panel guide-portal-card" aria-live="polite">
          {/* 1. Department & Category Header */}
          <div className="guide-header-block">
            <div className="guide-title-row">
              <div className="guide-cat-icon" aria-hidden="true">
                {selectedCat.icon}
              </div>
              <div>
                <div className="guide-badges-row">
                  <span className="office-badge">Official Guidance • {district}, Bihar</span>
                  <span className="sla-badge">⏱ Est. Resolution: {selectedCat.slaDays}</span>
                </div>
                <h2 className="guide-cat-title">{selectedCat.title}</h2>
                <p className="guide-dept-line">
                  <strong>Responsible Department:</strong> {selectedCat.department}
                </p>
              </div>
            </div>
          </div>

          {/* 2. How to File a Complaint (Step-by-Step Process) */}
          <div className="guide-section">
            <h3>How to File a Complaint (Step-by-Step)</h3>
            <ol className="guide-steps-list">
              {selectedCat.steps.map((stepText, idx) => (
                <li key={idx}>
                  <span className="guide-step-num">{idx + 1}</span>
                  <span>{stepText}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* 3. Documents / Details Required */}
          <div className="guide-section">
            <h3>Documents &amp; Details Required</h3>
            <ul className="guide-checklist">
              {selectedCat.documentsRequired.map((doc) => (
                <li key={doc}>✓ {doc}</li>
              ))}
            </ul>
          </div>

          {/* 4. Official Portal Links & Emergency Helplines */}
          <div className="guide-section">
            <h3>Official Portal Links &amp; Helplines</h3>
            <div className="guide-portal-buttons">
              <a
                href={selectedCat.portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary-pill"
                style={{ textDecoration: "none" }}
                onClick={() => setActiveStep(3)}
              >
                Go to {selectedCat.portalName} →
              </a>
              {selectedCat.secondaryPortalUrl && (
                <a
                  href={selectedCat.secondaryPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-pill"
                  style={{ textDecoration: "none" }}
                  onClick={() => setActiveStep(3)}
                >
                  Open {selectedCat.secondaryPortalName} ↗
                </a>
              )}
            </div>

            <div className="helpline-chips-grid">
              {selectedCat.helplines.map((h) => (
                <a key={h.number} href={`tel:${h.number}`} className="helpline-chip">
                  <span>📞 {h.label}:</span>
                  <strong>{h.number}</strong>
                </a>
              ))}
              <a href={`tel:${districtInfo.helpline}`} className="helpline-chip">
                <span>🏛️ {district} District Helpline:</span>
                <strong>{districtInfo.helpline}</strong>
              </a>
            </div>
          </div>

          {/* 5. Escalation & Last Verified Trust Badge */}
          <div className="guide-escalation-box">
            <strong>What if your complaint isn&apos;t resolved?</strong>
            <p>{selectedCat.escalationNote}</p>
            <div className="guide-escalation-meta">
              <span>
                <strong>Appellate Authority:</strong> {selectedCat.escalationOfficer} ({district})
              </span>
              <span className="guide-verified-badge">
                ✓ Official link • Verified • {selectedCat.lastVerified}
              </span>
            </div>
          </div>

          <div className="guide-privacy-note">
            🔒 <strong>Privacy Notice:</strong> Jan Sahayak is a citizen guidance portal and does not
            collect or store your personal grievance details here. All complaints are lodged directly
            on the official Government portal.
          </div>
        </section>
      </div>

      {/* Official Escalation Guide Modal (Zero Personal Data Form) */}
      {escalateOpen && (
        <div
          id="escalateGuideModal"
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target.id === "escalateGuideModal") setEscalateOpen(false);
          }}
        >
          <div className="modal-card detail-modal-card">
            <button
              className="modal-close-btn"
              type="button"
              aria-label="Close modal"
              onClick={() => setEscalateOpen(false)}
            >
              ✕
            </button>
            <span
              className="office-badge"
              style={{ background: "var(--danger-soft)", color: "var(--danger-text)" }}
            >
              Appellate &amp; Escalation Guide • {district}
            </span>
            <h2 style={{ margin: "6px 0", fontSize: "1.18rem" }}>
              What if your {selectedCat.title} complaint isn&apos;t resolved?
            </h2>
            <p style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
              {selectedCat.escalationNote}
            </p>
            <div
              style={{
                background: "var(--bg-page)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "12px",
                padding: "12px",
                margin: "12px 0",
                fontSize: "0.86rem"
              }}
            >
              <div>
                <strong>Appellate Authority:</strong> {selectedCat.escalationOfficer} ({district})
              </div>
              <div style={{ marginTop: "4px" }}>
                <strong>{district} District Helpline:</strong>{" "}
                <a href={`tel:${districtInfo.helpline}`}>{districtInfo.helpline}</a>
              </div>
              <div style={{ marginTop: "4px" }}>
                <strong>Bihar Lok Shikayat Toll-Free:</strong>{" "}
                <a href="tel:18003456284">1800-345-6284</a>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "14px" }}>
              <a
                href="https://lokshikayat.bihar.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary-pill"
                style={{ textDecoration: "none" }}
              >
                Open Bihar Lok Shikayat Portal ↗
              </a>
              <a
                href="https://pgportal.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-pill"
                style={{ textDecoration: "none" }}
              >
                Open CPGRAMS Portal ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
