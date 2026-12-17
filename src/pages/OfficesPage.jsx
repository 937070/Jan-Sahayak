import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CIVIC_DATA } from "../data/civicData";
import { useApp, getDistrictOffices, getGoogleMapsUrl } from "../context/AppContext";

const OFFICE_TYPES = [
  { id: "All", label: "All Offices" },
  { id: "Police Station", label: "🚔 Police Station" },
  { id: "Block Office", label: "🏛️ Block Office" },
  { id: "Others", label: "🎧 Others & Help Desk" }
];

export default function OfficesPage() {
  const { district } = useApp();
  const [officeType, setOfficeType] = useState("All");
  const [search, setSearch] = useState("");
  const [previewOffice, setPreviewOffice] = useState(null);

  const q = search.trim().toLowerCase();
  const baseList = getDistrictOffices(district);
  const filtered = baseList.filter((o) => {
    const typeOk = officeType === "All" || o.type === officeType;
    const searchOk =
      !q ||
      o.name.toLowerCase().includes(q) ||
      o.officer.toLowerCase().includes(q) ||
      o.address.toLowerCase().includes(q);
    return typeOk && searchOk;
  });

  return (
    <div className="page-container">
      <div className="view-banner-header">
        <div className="view-header-left">
          <Link to="/" className="back-btn" aria-label="Back to Home" style={{ textDecoration: "none" }}>
            ←
          </Link>
          <div>
            <h1>Nearby Public Offices</h1>
            <p>
              Verified contacts, addresses &amp; directions in <strong>{district}</strong>, Bihar
            </p>
          </div>
        </div>
        <div className="view-search-wrap">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by office, SHO, BDO, block..."
            aria-label="Search nearby public offices"
          />
        </div>
      </div>

      <div className="filter-tabs-bar">
        {OFFICE_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`filter-tab ${officeType === t.id ? "active" : ""}`}
            onClick={() => setOfficeType(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>No offices found matching that filter in {district}.</p>
        </div>
      ) : (
        <div className="offices-grid">
          {filtered.map((o) => (
            <article key={o.id} className="office-card">
              <div className="office-info">
                <span className="office-badge">{o.type} • Verified Contact</span>
                <h3>{o.name}</h3>
                <p className="office-meta">
                  <strong>Officer:</strong> {o.officer}
                </p>
                <p className="office-meta">📍 {o.address}</p>
                <p className="office-meta">🕒 {o.hours}</p>
                <div className="office-actions">
                  <a
                    className="btn-primary-pill"
                    href={getGoogleMapsUrl(o)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ padding: "7px 14px", fontSize: "0.78rem", textDecoration: "none" }}
                  >
                    Get Directions ↗
                  </a>
                  <button
                    className="btn-outline-pill"
                    type="button"
                    style={{ padding: "6px 12px", fontSize: "0.76rem" }}
                    onClick={() => setPreviewOffice(o)}
                  >
                    Map Preview
                  </button>
                  <a className="call-chip" href={`tel:${o.phone}`}>
                    📞 {o.phone}
                  </a>
                </div>
              </div>
              <div
                className="mini-map-preview"
                role="button"
                tabIndex={0}
                aria-label={`Preview map for ${o.name}`}
                onClick={() => setPreviewOffice(o)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setPreviewOffice(o);
                  }
                }}
              >
                <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <rect width="120" height="120" fill="#E9F2EA" />
                  <path d="M0 30 L120 42 M0 82 L120 70 M38 0 L48 120 M86 0 L78 120" stroke="#FFFFFF" strokeWidth="6" />
                  <path d="M0 30 L120 42 M38 0 L48 120" stroke="#C5D8CB" strokeWidth="2" strokeDasharray="4 3" />
                  <rect x="14" y="48" width="18" height="14" rx="2" fill="#D4E4D8" />
                  <rect x="60" y="14" width="20" height="16" rx="2" fill="#D4E4D8" />
                  <circle cx="62" cy="58" r="14" fill="rgba(11,79,50,0.14)" />
                  <path d="M62 38 C54 38 48 44 48 52 C48 62 62 76 62 76 C62 76 76 62 76 52 C76 44 70 38 62 38 Z" fill="#D9383A" />
                  <circle cx="62" cy="52" r="5" fill="#FFFFFF" />
                  <rect x="6" y="96" width="108" height="18" rx="4" fill="rgba(255,255,255,0.9)" />
                  <text x="60" y="108" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0B4F32">
                    {o.distanceKm} • {o.district}
                  </text>
                </svg>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="data-updated-banner">
        <span className="check-badge" aria-hidden="true">
          ✓
        </span>
        <span>
          Data last updated: <strong>{CIVIC_DATA.lastUpdated}</strong> • Verified against Bihar
          District Administration Directory
        </span>
      </div>

      {/* Interactive Directions Preview Modal */}
      {previewOffice && (
        <div
          id="officePreviewModal"
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target.id === "officePreviewModal") setPreviewOffice(null);
          }}
        >
          <div className="modal-card detail-modal-card">
            <button
              className="modal-close-btn"
              type="button"
              aria-label="Close modal"
              onClick={() => setPreviewOffice(null)}
            >
              ✕
            </button>
            <span className="office-badge">
              {previewOffice.type} • {previewOffice.district}
            </span>
            <h2 style={{ margin: "6px 0 4px", fontSize: "1.18rem" }}>{previewOffice.name}</h2>
            <p style={{ margin: "0 0 12px", color: "var(--text-secondary)", fontSize: "0.86rem" }}>
              📍 {previewOffice.address}
            </p>

            <div
              style={{
                borderRadius: "14px",
                overflow: "hidden",
                border: "1px solid var(--border-subtle)",
                marginBottom: "14px",
                background: "#E9F2EA"
              }}
            >
              <svg viewBox="0 0 460 180" style={{ width: "100%", height: "auto", display: "block" }} xmlns="http://www.w3.org/2000/svg">
                <rect width="460" height="180" fill="#EAF3EC" />
                <path d="M0 50 L460 72 M0 132 L460 118 M110 0 L135 180 M310 0 L285 180" stroke="#FFFFFF" strokeWidth="10" />
                <path d="M60 140 Q180 120 290 76" fill="none" stroke="#0B4F32" strokeWidth="4" strokeDasharray="7 5" />
                <circle cx="60" cy="140" r="8" fill="#195BB5" />
                <text x="60" y="162" textAnchor="middle" fontSize="11" fontWeight="700" fill="#195BB5">
                  Your Area
                </text>
                <path d="M290 42 C278 42 268 52 268 64 C268 80 290 100 290 100 C290 100 312 80 312 64 C312 52 302 42 290 42 Z" fill="#D9383A" />
                <circle cx="290" cy="64" r="7" fill="#FFFFFF" />
                <rect x="200" y="108" width="180" height="26" rx="13" fill="#0B4F32" />
                <text x="290" y="125" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
                  {previewOffice.distanceKm} • Approx. 8–12 mins
                </text>
              </svg>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
                fontSize: "0.84rem",
                marginBottom: "16px"
              }}
            >
              <div style={{ background: "var(--bg-page)", padding: "10px", borderRadius: "10px" }}>
                <strong>Landline</strong>
                <br />
                <a href={`tel:${previewOffice.phone}`}>{previewOffice.phone}</a>
              </div>
              <div style={{ background: "var(--bg-page)", padding: "10px", borderRadius: "10px" }}>
                <strong>Helpline / Mobile</strong>
                <br />
                <a href={`tel:${previewOffice.mobile}`}>{previewOffice.mobile}</a>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <a
                href={getGoogleMapsUrl(previewOffice)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary-pill"
                style={{ textDecoration: "none" }}
              >
                Open in Google Maps ↗
              </a>
              <a
                href={`tel:${previewOffice.phone}`}
                className="btn-outline-pill"
                style={{ textDecoration: "none" }}
              >
                Call Office Now
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
