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

  const listings = agency.listings || [];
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
        <div className="model-form-actions" style={{ justifyContent: "flex-start", marginTop: 20 }}>
          <Link className="button primary" href="/agency/escorts/new">Add escort profile</Link>
        </div>
        <div className="model-form-grid" style={{ marginTop: 24 }}>
          <div><strong>{listings.length}</strong><p>Escort listings</p></div>
          <div><strong>{listings.filter(item => item.status === "APPROVED" && item.isPublished).length}</strong><p>Published listings</p></div>
          <div><strong>{listings.filter(item => item.status === "PENDING").length}</strong><p>Pending review</p></div>
        </div>
        <section className="model-form-section" style={{ marginTop: 24 }}>
          <h2>Escort profiles</h2>
          {listings.length === 0
            ? <div className="empty-state"><p>You have not added any escort profiles yet.</p><p>Add profiles here; each profile will be associated with this agency and managed from this dashboard.</p><Link className="button primary" href="/agency/escorts/new">Add your first escort</Link></div>
            : <div className="model-form-grid">{listings.map(item => <article key={item.id} className="auth-card">
                {item.media?.[0]?.url && <img src={item.media[0].url} alt={item.name} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: 10 }} />}
                <strong>{item.name}</strong>
                <p>{item.area}, {item.county}</p>
                <span className="eyebrow">{item.status}{item.isPublished ? " · PUBLISHED" : " · NOT PUBLISHED"}</span>
                {item.subscriptions?.[0] && <p>{item.subscriptions[0].plan?.name || "Subscription"} · {item.subscriptions[0].status}</p>}
              </article>)}</div>}
        </section>
        {members.length > 0 && <section className="model-form-section" style={{ marginTop: 24 }}>
          <h2>Existing profile memberships</h2>
          <div className="model-form-grid">{members.map(member => <article key={member.id} className="auth-card">
            <strong>{member.modelProfile?.displayName || "Model profile"}</strong>
            <p>{member.modelProfile?.area || ""}{member.modelProfile?.county ? ", " + member.modelProfile.county : ""}</p>
            <span className="eyebrow">{member.status}</span>
          </article>)}</div>
        </section>}
      </div>
    </section>
  </main>;
}
