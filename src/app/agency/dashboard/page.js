"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

export default function AgencyDashboardPage() {
  const [agency, setAgency] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/agencies/mine")
      .then(({ agency: current }) => { if (active) setAgency(current); })
      .catch((err) => { if (active) setError(err.message || "Could not load your agency."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <main className="page-content"><div className="empty-state">Loading agency dashboard...</div></main>;
  if (error) return <main className="page-content"><section className="auth-card wide"><h1>Agency dashboard</h1><p className="model-form-error">{error}</p><Link className="button primary" href="/agency/create">Register an agency</Link></section></main>;
  if (!agency) return null;

  const members = agency.memberships || [];
  return <main className="page-content">
    <section className="auth-card wide" style={{ padding: 0, overflow: "hidden" }}>
      <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 5", minHeight: 150, maxHeight: 340, background: "#171717" }}>
        {agency.bannerImageUrl
          ? <img src={agency.bannerImageUrl} alt={agency.name + " banner"} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          : <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", color: "#aaa" }}>Agency banner not set</div>}
      </div>
      <div style={{ padding: "clamp(20px, 4vw, 36px)" }}>
        <div className="eyebrow">AGENCY MANAGEMENT</div>
        <h1>{agency.name}</h1>
        <p className="lead">{agency.area || "Location not set"}{agency.county ? ", " + agency.county + " County" : ""}</p>
        {agency.description && <p>{agency.description}</p>}
        <div className="model-form-grid" style={{ marginTop: 24 }}>
          <div><strong>{members.filter(member => member.status === "ACTIVE").length}</strong><p>Active members</p></div>
          <div><strong>{members.filter(member => member.status === "PENDING").length}</strong><p>Pending invitations</p></div>
        </div>
        <section className="model-form-section" style={{ marginTop: 24 }}>
          <h2>Agency members</h2>
          {members.length === 0
            ? <div className="empty-state"><p>No model profiles have joined this agency yet.</p><p>Invite existing profile owners and they must accept before appearing as members.</p></div>
            : <div className="model-form-grid">{members.map(member => <article key={member.id} className="auth-card">
                <strong>{member.modelProfile?.displayName || "Model profile"}</strong>
                <p>{member.modelProfile?.area || ""}{member.modelProfile?.county ? ", " + member.modelProfile.county : ""}</p>
                <span className="eyebrow">{member.status}</span>
              </article>)}</div>}
        </section>
      </div>
    </section>
  </main>;
}
