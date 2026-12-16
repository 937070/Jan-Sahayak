/* Jan Sahayak (जन सहायक) — Supabase REST Client (Publishable Key Only) */

window.JAN_SAHAYAK_SUPABASE = (function () {
  const SUPABASE_URL = "https://yvxuqtzdondzzylsmjhf.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_nGFuKbAOMZqTCLPkS3UN0g_OjLcAuFt";

  function buildHeaders(extra = {}) {
    return Object.assign(
      {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
        "Content-Type": "application/json"
      },
      extra
    );
  }

  async function insertRecord(table, payload) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${encodeURIComponent(table)}`, {
      method: "POST",
      headers: buildHeaders({ Prefer: "return=minimal" }),
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errJson = await res.json();
        detail = errJson.message || errJson.hint || detail;
      } catch (_) {}
      throw new Error(detail);
    }

    return { ok: true };
  }

  async function trackComplaint(trackingId) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/track_complaint`, {
      method: "POST",
      headers: buildHeaders(),
      body: JSON.stringify({ p_tracking_id: trackingId })
    });

    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errJson = await res.json();
        detail = errJson.message || detail;
      } catch (_) {}
      throw new Error(detail);
    }

    const rows = await res.json();
    return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
  }

  return {
    url: SUPABASE_URL,
    insertRecord,
    trackComplaint
  };
})();
