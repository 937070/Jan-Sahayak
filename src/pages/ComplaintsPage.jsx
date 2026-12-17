import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CIVIC_DATA } from "../data/civicData";
import { useApp } from "../context/AppContext";
import { insertRecord, trackComplaint } from "../lib/supabase";

export default function ComplaintsPage() {
  const { district, complaints, setComplaints } = useApp();

  const [selectedCat, setSelectedCat] = useState(CIVIC_DATA.complaintCategories[0]);
  const [step, setStep] = useState(1);
  const [trackerMode, setTrackerMode] = useState(false);

  // Complaint Form State
  const blocks = (CIVIC_DATA.districts[district] || CIVIC_DATA.districts.Sitamarhi).blocks;
  const [cmpName, setCmpName] = useState("");
  const [cmpPhone, setCmpPhone] = useState("");
  const [cmpBlock, setCmpBlock] = useState(blocks[0]);
  const [cmpRef, setCmpRef] = useState("");
  const [cmpSummary, setCmpSummary] = useState("");
  const [cmpSubmitting, setCmpSubmitting] = useState(false);
  const [cmpError, setCmpError] = useState("");

  // Tracker State
  const [trackInput, setTrackInput] = useState(complaints[0]?.id || "");
  const [trackedTicket, setTrackedTicket] = useState(complaints[0] || null);
  const [trackSearching, setTrackSearching] = useState(false);
  const [trackNotFound, setTrackNotFound] = useState("");

  // Escalation Modal State
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [escName, setEscName] = useState("");
  const [escMobile, setEscMobile] = useState("");
  const [escTracking, setEscTracking] = useState(complaints[0]?.id || "");
  const [escReason, setEscReason] = useState("");
  const [escSaving, setEscSaving] = useState(false);
  const [escResult, setEscResult] = useState(null);

  async function handleComplaintSubmit(e) {
    e.preventDefault();
    setCmpSubmitting(true);
    setCmpError("");

    const code = district.slice(0, 3).toUpperCase();
    const randomNum = Math.floor(10000 + Math.random() * 89999);
    const newId = `BIH-${code}-2026-${randomNum}`;
    const activeBlock = blocks.includes(cmpBlock) ? cmpBlock : blocks[0];
    const stepsPayload = [
      { label: "Complaint Registered via Jan Sahayak", time: "Just now" },
      { label: `Assigned to ${selectedCat.department}`, time: "Automated Routing" },
      { label: `Expected SLA: ${selectedCat.slaDays}`, time: "Pending officer review" }
    ];

    try {
      await insertRecord("complaints", {
        tracking_id: newId,
        category: selectedCat.title,
        department: `${selectedCat.department} (${district})`,
        district,
        block: `${activeBlock}, ${district}`,
        citizen_name: cmpName.trim(),
        mobile: cmpPhone.trim(),
        reference_no: cmpRef.trim() || null,
        summary: cmpSummary.trim(),
        status: "Registered — Routed to Nodal Officer",
        sla_days: selectedCat.slaDays,
        steps: stepsPayload
      });

      const newTicket = {
        id: newId,
        category: selectedCat.title,
        department: `${selectedCat.department} (${district})`,
        citizenName: cmpName.trim(),
        block: `${activeBlock}, ${district}`,
        summary: cmpSummary.trim(),
        status: "Registered — Saved in Backend",
        submittedOn: new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }),
        steps: stepsPayload
      };

      setComplaints((prev) => [newTicket, ...prev]);
      setTrackedTicket(newTicket);
      setTrackInput(newId);
      setEscTracking(newId);
      setTrackerMode(true);
      setStep(4);
      setCmpName("");
      setCmpPhone("");
      setCmpRef("");
      setCmpSummary("");
    } catch (err) {
      setCmpError(`Submission failed: ${err.message}`);
    } finally {
      setCmpSubmitting(false);
    }
  }

  async function performLookup(trackingId) {
    const cleaned = trackingId.trim().toUpperCase();
    if (!cleaned) return;
    setTrackSearching(true);
    setTrackNotFound("");

    try {
      const remote = await trackComplaint(cleaned);
      if (remote) {
        setTrackedTicket({
          id: remote.tracking_id,
          category: remote.category,
          department: remote.department,
          block: remote.block,
          summary: remote.summary,
          status: remote.status,
          submittedOn: new Date(remote.created_at).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
          }),
          steps: Array.isArray(remote.steps) ? remote.steps : []
        });
        setTrackSearching(false);
        return;
      }
    } catch (_) {}

    const local = complaints.find((c) => c.id.toUpperCase() === cleaned);
    if (local) {
      setTrackedTicket(local);
    } else {
      setTrackedTicket(null);
      setTrackNotFound(cleaned);
    }
    setTrackSearching(false);
  }

  async function handleEscalationSubmit(e) {
    e.preventDefault();
    setEscSaving(true);
    setEscResult(null);

    try {
      await insertRecord("complaint_escalations", {
        tracking_id: escTracking.trim() || null,
        category: selectedCat.title,
        district,
        appellate_officer: selectedCat.escalationOfficer,
        citizen_name: escName.trim(),
        mobile: escMobile.trim(),
        reason: escReason.trim()
      });
      setEscResult({
        ok: true,
        msg: `✓ Escalation saved in Supabase and flagged for ${selectedCat.escalationOfficer} (${district}).`
      });
      setEscName("");
      setEscMobile("");
      setEscReason("");
    } catch (err) {
      setEscResult({ ok: false, msg: `Failed to log escalation: ${err.message}` });
    } finally {
      setEscSaving(false);
    }
  }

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
            <p>Register civic grievances, route to the right department, and track resolution status</p>
          </div>
        </div>
        <button
          className="btn-outline-light"
          type="button"
          onClick={() => {
            const next = !trackerMode;
            setTrackerMode(next);
            setStep(next ? 4 : 2);
          }}
        >
          {trackerMode ? "+ Register New Complaint" : "Track Existing ID"}
        </button>
      </div>

      {/* 4-Step Progress Tracker */}
      <div className="stepper-card">
        <div className="stepper-label-row">
          <strong>Complaint Process</strong>
          <span className="step-status-pill">Step {step} of 4</span>
        </div>
        <div className="stepper-track">
          {stepItems.map((item, idx) => (
            <React.Fragment key={item.num}>
              <div
                className={`step-item ${step === item.num ? "active" : ""} ${
                  step > item.num ? "completed" : ""
                }`}
              >
                <div className="step-circle">{item.num}</div>
                <span>{item.label}</span>
              </div>
              {idx < stepItems.length - 1 && <div className="step-line" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="complaints-layout">
        {/* Left Column: Category Selector */}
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
                  setTrackerMode(false);
                  setStep(2);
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
            >
              Go to {selectedCat.title} Portal →
            </a>
            <button
              className="escalate-link-btn"
              type="button"
              onClick={() => setEscalateOpen(true)}
            >
              Or Escalate Complaint (DM / Lok Shikayat)
            </button>
          </div>
        </div>

        {/* Right Column: Form or Tracker */}
        <div className="complaint-workspace-panel">
          {trackerMode ? (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  flexWrap: "wrap",
                  marginBottom: "12px"
                }}
              >
                <h3 style={{ margin: 0 }}>Track Grievance Status</h3>
                <button
                  className="text-link-btn"
                  type="button"
                  onClick={() => {
                    setTrackerMode(false);
                    setStep(2);
                  }}
                >
                  + Register New Complaint
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  performLookup(trackInput);
                }}
                style={{ display: "flex", gap: "8px", marginBottom: "14px" }}
              >
                <input
                  type="text"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder="Enter Tracking ID (e.g. BIH-STM-2026-41082)"
                  style={{
                    flex: 1,
                    border: "1px solid var(--border-strong)",
                    borderRadius: "10px",
                    padding: "8px 12px"
                  }}
                />
                <button className="btn-primary-pill" type="submit">
                  Track
                </button>
              </form>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "12px" }}>
                <span style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
                  Quick lookup:
                </span>
                {complaints.slice(0, 3).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="prompt-chip"
                    onClick={() => {
                      setTrackInput(c.id);
                      performLookup(c.id);
                    }}
                  >
                    {c.id}
                  </button>
                ))}
              </div>

              {trackSearching && (
                <div className="empty-state">
                  <p>Checking live status for <strong>{trackInput}</strong>...</p>
                </div>
              )}

              {!trackSearching && trackNotFound && (
                <div className="empty-state">
                  <p>
                    No record found for <strong>{trackNotFound}</strong>. Try one of the sample IDs
                    above or register a new complaint.
                  </p>
                </div>
              )}

              {!trackSearching && trackedTicket && (
                <div className="tracking-ticket-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "6px"
                    }}
                  >
                    <strong>
                      {trackedTicket.category} • {trackedTicket.block}
                    </strong>
                    <span className="step-status-pill">{trackedTicket.status}</span>
                  </div>
                  <div className="tracking-id-box">
                    <span>Tracking ID: {trackedTicket.id}</span>
                    <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-sans)" }}>
                      Filed: {trackedTicket.submittedOn}
                    </span>
                  </div>
                  <p style={{ margin: "6px 0", fontSize: "0.84rem" }}>
                    <strong>Department:</strong> {trackedTicket.department}
                  </p>
                  <p style={{ margin: "4px 0", fontSize: "0.84rem", color: "var(--text-secondary)" }}>
                    <strong>Issue:</strong> {trackedTicket.summary}
                  </p>
                  <ul className="timeline-list">
                    {trackedTicket.steps.map((st, idx) => (
                      <li key={idx}>
                        <strong>{st.label}</strong>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                          {st.time}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "10px",
                  marginBottom: "12px"
                }}
              >
                <div>
                  <span className="office-badge">
                    {selectedCat.icon} {selectedCat.title} • SLA: {selectedCat.slaDays}
                  </span>
                  <h3 style={{ margin: "4px 0 2px" }}>
                    Submit Grievance to {district} Department
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                    <strong>Routed Department:</strong> {selectedCat.department}
                  </p>
                </div>
              </div>

              <form className="form-grid" onSubmit={handleComplaintSubmit}>
                <div className="form-field">
                  <label htmlFor="cmpName">Citizen Full Name *</label>
                  <input
                    id="cmpName"
                    type="text"
                    required
                    value={cmpName}
                    onFocus={() => setStep(3)}
                    onChange={(e) => setCmpName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="cmpPhone">Mobile Number *</label>
                  <input
                    id="cmpPhone"
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={cmpPhone}
                    onFocus={() => setStep(3)}
                    onChange={(e) => setCmpPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="cmpBlock">Block / Urban Area ({district})</label>
                  <select
                    id="cmpBlock"
                    value={blocks.includes(cmpBlock) ? cmpBlock : blocks[0]}
                    onChange={(e) => setCmpBlock(e.target.value)}
                  >
                    {blocks.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="cmpRef">Application / Ration / Case No. (Optional)</label>
                  <input
                    id="cmpRef"
                    type="text"
                    value={cmpRef}
                    onChange={(e) => setCmpRef(e.target.value)}
                    placeholder="e.g. BRCCO/2026/12345"
                  />
                </div>
                <div className="form-field full-span">
                  <label htmlFor="cmpSummary">Describe Your Issue *</label>
                  <textarea
                    id="cmpSummary"
                    rows="3"
                    required
                    value={cmpSummary}
                    onFocus={() => setStep(3)}
                    onChange={(e) => setCmpSummary(e.target.value)}
                    placeholder="Explain the issue, date, and office/shop details clearly..."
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
                  <span
                    style={{
                      fontSize: "0.76rem",
                      color: cmpError ? "var(--danger-text)" : "var(--text-muted)"
                    }}
                  >
                    {cmpError || "✓ Saves to Supabase & generates instant Tracking ID"}
                  </span>
                  <button type="submit" className="btn-primary-pill" disabled={cmpSubmitting}>
                    {cmpSubmitting ? "Submitting..." : "Submit Complaint & Generate ID"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Escalation Modal */}
      {escalateOpen && (
        <div
          id="escalateModal"
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target.id === "escalateModal") setEscalateOpen(false);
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
              Escalation Channel • Bihar Lok Shikayat
            </span>
            <h2 style={{ margin: "6px 0", fontSize: "1.18rem" }}>Escalate Unresolved Complaint</h2>
            <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
              If your {selectedCat.title} grievance has exceeded the SLA ({selectedCat.slaDays}),
              escalate directly to the appellate authority in <strong>{district}</strong>:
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
                <strong>Appellate Officer:</strong> {selectedCat.escalationOfficer}
              </div>
              <div style={{ marginTop: "4px" }}>
                <strong>District Helpline:</strong>{" "}
                {(CIVIC_DATA.districts[district] || CIVIC_DATA.districts.Sitamarhi).helpline}
              </div>
              <div style={{ marginTop: "4px" }}>
                <strong>State Lok Shikayat Toll-Free:</strong> 1800-345-6284
              </div>
            </div>

            <form className="form-grid" onSubmit={handleEscalationSubmit}>
              <div className="form-field">
                <label htmlFor="escName">Citizen Name *</label>
                <input
                  id="escName"
                  type="text"
                  required
                  value={escName}
                  onChange={(e) => setEscName(e.target.value)}
                  placeholder="Full name"
                />
              </div>
              <div className="form-field">
                <label htmlFor="escMobile">Mobile Number *</label>
                <input
                  id="escMobile"
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  maxLength={10}
                  value={escMobile}
                  onChange={(e) => setEscMobile(e.target.value)}
                  placeholder="10-digit mobile"
                />
              </div>
              <div className="form-field full-span">
                <label htmlFor="escTracking">Tracking ID (Optional)</label>
                <input
                  id="escTracking"
                  type="text"
                  value={escTracking}
                  onChange={(e) => setEscTracking(e.target.value)}
                  placeholder="e.g. BIH-STM-2026-41082"
                />
              </div>
              <div className="form-field full-span">
                <label htmlFor="escReason">Reason for Escalation *</label>
                <textarea
                  id="escReason"
                  rows="2"
                  required
                  value={escReason}
                  onChange={(e) => setEscReason(e.target.value)}
                  placeholder="e.g. No action taken within SLA, urgent intervention requested..."
                />
              </div>
              <div
                className="form-field full-span"
                style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}
              >
                <button className="btn-primary-pill" type="submit" disabled={escSaving}>
                  {escSaving ? "Logging..." : "Log Escalation Request"}
                </button>
                <a
                  href="https://lokshikayat.bihar.gov.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-pill"
                  style={{ textDecoration: "none" }}
                >
                  Bihar Lok Shikayat Portal ↗
                </a>
              </div>
            </form>

            {escResult && (
              <p
                style={{
                  marginTop: "12px",
                  color: escResult.ok ? "var(--green-deep)" : "var(--danger-text)",
                  fontWeight: 700,
                  fontSize: "0.85rem"
                }}
              >
                {escResult.msg}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
