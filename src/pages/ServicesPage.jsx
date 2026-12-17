import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { CIVIC_DATA } from "../data/civicData";
import { useApp } from "../context/AppContext";

const CATEGORIES = ["All", "Students", "Farmers", "Common People", "Business"];

export default function ServicesPage() {
  const { persona } = useApp();
  const [selectedCategory, setSelectedCategory] = useState(
    persona === "all" ? "All" : persona
  );
  const [search, setSearch] = useState("");

  useEffect(() => {
    setSelectedCategory(persona === "all" ? "All" : persona);
  }, [persona]);

  const q = search.trim().toLowerCase();
  const filtered = CIVIC_DATA.schemes.filter((s) => {
    const catOk = selectedCategory === "All" || s.category === selectedCategory;
    const searchOk =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.shortDesc.toLowerCase().includes(q) ||
      s.tags.some((t) => t.toLowerCase().includes(q));
    return catOk && searchOk;
  });

  return (
    <div className="page-container">
      <div className="view-banner-header">
        <div className="view-header-left">
          <Link to="/" className="back-btn" aria-label="Back to Home" style={{ textDecoration: "none" }}>
            ←
          </Link>
          <div>
            <h1>Schemes &amp; Services</h1>
            <p>Verified Central &amp; Bihar Government schemes, certificates, and welfare portals</p>
          </div>
        </div>
        <div className="view-search-wrap">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search schemes, certificates, portals..."
            aria-label="Search schemes and services"
          />
        </div>
      </div>

      <div className="filter-tabs-bar" role="tablist" aria-label="Scheme categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat}
            className={`filter-tab ${selectedCategory === cat ? "active" : ""}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat === "Students" && "🎓 "}
            {cat === "Farmers" && "🌾 "}
            {cat === "Common People" && "👥 "}
            {cat === "Business" && "🏪 "}
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>
            No schemes matched your search or filter. Try clearing filters or asking{" "}
            <Link to="/ai-help">AI Sahayak</Link>.
          </p>
          <button
            className="btn-outline-pill"
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearch("");
            }}
          >
            Show All Schemes
          </button>
        </div>
      ) : (
        <div className="schemes-grid">
          {filtered.map((s) => (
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
                  className="scheme-verified-mini"
                  style={{ textDecoration: "none" }}
                >
                  ✓ Official Portal ↗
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
      )}
    </div>
  );
}
