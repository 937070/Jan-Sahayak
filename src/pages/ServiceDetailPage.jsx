import React, { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { CIVIC_DATA } from "../data/civicData";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabase";

export default function ServiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { district, sendChatMessage } = useApp();

  const scheme = CIVIC_DATA.schemes.find((s) => s.id === id);

  const [showHelpForm, setShowHelpForm] = useState(false);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);

  if (!scheme) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <h2>Scheme or Service Not Found</h2>
          <p>The requested scheme could not be found in the Jan Sahayak directory.</p>
          <Link to="/services" className="btn-primary-pill" style={{ textDecoration: "none" }}>
            Browse All Schemes →
          </Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setResult(null);

    const code = district.slice(0, 3).toUpperCase();
    const referenceId = `JS-${code}-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      const { error } = await supabase.from("scheme_inquiries").insert({
        reference_id: referenceId,
        full_name: name.trim(),
        mobile_number: mobile.trim(),
        topic: scheme.title,
        email: null,
        message: notes.trim(),
        district,
        status: "Received"
      });

      if (error) {
        throw new Error(error.message || "Unable to save inquiry.");
      }

      setResult({ ok: true, ref: referenceId });
      setName("");
      setMobile("");
      setNotes("");
    } catch (err) {
      setResult({
        ok: false,
        error:
          err?.message === "Failed to fetch"
            ? "Network error while connecting to the server. Please try again."
            : err.message
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-container">
      <div className="view-banner-header">
        <div className="view-header-left">
          <Link
            to="/services"
            className="back-btn"
            aria-label="Back to Schemes"
            style={{ textDecoration: "none" }}
          >
            ←
          </Link>
          <div>
            <h1>{scheme.title}</h1>
            <p>
              {scheme.category} • {scheme.shortDesc}
            </p>
          </div>
        </div>
        <a
          href={scheme.portalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline-light"
          style={{ textDecoration: "none" }}
        >
          Apply on Official Portal ↗
        </a>
      </div>

      <div className="complaint-workspace-panel">
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
          <div
            className={`scheme-icon-box ${
              scheme.category === "Common People" ? "cat-Common" : `cat-${scheme.category}`
            }`}
          >
            {scheme.icon}
          </div>
          <div>
            <span className="scheme-tag">{scheme.category} • Official Portal</span>
            <h2 style={{ margin: "4px 0 0", fontSize: "1.2rem" }}>{scheme.title}</h2>
          </div>
        </div>

        <div
          style={{
            background: "var(--green-soft)",
            padding: "9px 12px",
            borderRadius: "10px",
            fontSize: "0.8rem",
            color: "var(--green-deep)",
            fontWeight: 700,
            marginBottom: "16px"
          }}
        >
          ✓ Official link • Source checked • Last verified: {scheme.lastVerified}
        </div>

        <h3 style={{ fontSize: "0.95rem", margin: "12px 0 6px" }}>Eligibility Criteria</h3>
        <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "0.88rem", color: "var(--text-secondary)" }}>
          {scheme.eligibility.map((item) => (
            <li key={item} style={{ marginBottom: "5px" }}>
              {item}
            </li>
          ))}
        </ul>

        <h3 style={{ fontSize: "0.95rem", margin: "16px 0 6px" }}>Required Documents</h3>
        <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "0.88rem", color: "var(--text-secondary)" }}>
          {scheme.documents.map((doc) => (
            <li key={doc} style={{ marginBottom: "5px" }}>
              {doc}
            </li>
          ))}
        </ul>

        <h3 style={{ fontSize: "0.95rem", margin: "16px 0 6px" }}>Step-by-Step Application</h3>
        <ol style={{ margin: 0, paddingLeft: "18px", fontSize: "0.88rem", color: "var(--text-secondary)" }}>
          {scheme.steps.map((step) => (
            <li key={step} style={{ marginBottom: "6px" }}>
              {step}
            </li>
          ))}
        </ol>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            marginTop: "20px",
            paddingTop: "16px",
            borderTop: "1px solid var(--border-subtle)"
          }}
        >
          <a
            href={scheme.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary-pill"
            style={{ textDecoration: "none" }}
          >
            Visit {scheme.portalName} ↗
          </a>
          {scheme.secondaryPortalUrl && (
            <a
              href={scheme.secondaryPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-pill"
              style={{ textDecoration: "none" }}
            >
              Open {scheme.secondaryPortalName} ↗
            </a>
          )}
          <button
            className="btn-outline-pill"
            type="button"
            onClick={() => {
              sendChatMessage(`Tell me about ${scheme.title}`, "chip");
              navigate("/ai-help");
            }}
          >
            Ask AI Sahayak
          </button>
          <button
            className="btn-outline-pill"
            type="button"
            onClick={() => setShowHelpForm((prev) => !prev)}
          >
            {showHelpForm ? "Hide Help Form" : "Request Help / Save Inquiry"}
          </button>
        </div>

        {showHelpForm && (
          <div
            style={{
              marginTop: "16px",
              padding: "14px",
              background: "var(--bg-page)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "12px"
            }}
          >
            <h4 style={{ margin: "0 0 10px", fontSize: "0.92rem", color: "var(--green-deep)" }}>
              Request District Help Desk Assistance ({district})
            </h4>
            <form className="form-grid" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="sdName">Full Name *</label>
                <input
                  id="sdName"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>
              <div className="form-field">
                <label htmlFor="sdMobile">Mobile Number *</label>
                <input
                  id="sdMobile"
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile"
                />
              </div>
              <div className="form-field full-span">
                <label htmlFor="sdNotes">What help do you need for {scheme.title}? *</label>
                <textarea
                  id="sdNotes"
                  rows="2"
                  required
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Eligibility check, RTPS document checklist, or form guidance..."
                />
              </div>
              <div
                className="form-field full-span"
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}
              >
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  Saved to Jan Sahayak Supabase Backend
                </span>
                <button type="submit" className="btn-primary-pill" disabled={saving}>
                  {saving ? "Saving..." : "Save Inquiry"}
                </button>
              </div>
            </form>

            {result && (
              <div
                style={{
                  marginTop: "10px",
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  color: result.ok ? "var(--green-deep)" : "var(--danger-text)"
                }}
              >
                {result.ok
                  ? `✓ Inquiry saved! Reference ID: ${result.ref} (${district} Help Desk).`
                  : `Could not save inquiry: ${result.error}`}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
