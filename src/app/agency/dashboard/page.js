"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

export default function AgencyDashboardPage() {
  const [agency, setAgency] = useState(null);
  const [listings, setListings] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest("/agencies/mine"),
      apiRequest("/agencies/mine/listings"),
      apiRequest("/subscriptions/agency-plans"),
    ])
      .then(([agencyResult, listingResult, planResult]) => {
        if (!active) return;
        setAgency(agencyResult.agency);
        setListings(Array.isArray(listingResult.listings) ? listingResult.listings : []);
        setPlans(Array.isArray(planResult) ? planResult : []);
      })
      .catch((err) => { if (active) setError(err.message || "Could not load your agency."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <main className="page-content"><div className="empty-state">Loading agency dashboard...</div></main>;
  if (error) return <main className="page-content"><section className="auth-card wide"><h1>Agency dashboard</h1><p className="model-form-error">{error}</p><Link className="button primary" href="/agency/create">Register an agency</Link></section></main>;
  if (!agency) return null;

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
        <div className="model-form-actions" style={{ justifyContent: "flex-start", marginTop: 24 }}>
          <Link className="button primary" href="/agency/escorts/new">Add escort profile</Link>
        </div>
        <div className="model-form-grid" style={{ marginTop: 24 }}>
          <div><strong>{listings.length}</strong><p>Agency profiles</p></div>
          <div><strong>{listings.filter(listing => listing.status === "APPROVED" && listing.isPublished).length}</strong><p>Approved and published</p></div>
          <div><strong>{listings.filter(listing => listing.status !== "APPROVED" || !listing.isPublished).length}</strong><p>Pending / inactive</p></div>
        </div>
        <section className="model-form-section" style={{ marginTop: 24 }}>
          <h2>Agency subscription plans</h2>
          <p>These plans are designed for agencies. The agency account is responsible for the subscription covering its adverts.</p>
          {plans.length === 0 ? <div className="empty-state">No agency plans are currently available. Contact the NairobiHub administrator.</div> : <div className="model-form-grid">{plans.map(plan => <article key={plan.id} className="auth-card"><div className="eyebrow">AGENCY PLAN</div><h3>{plan.name}</h3><strong>Ksh {Number(plan.priceKsh).toLocaleString()}</strong><p>{plan.durationDays} days · Up to {plan.maxActiveAdverts} active adverts</p><p>{plan.maxGalleryImages} gallery photos · {plan.maxVideos} videos</p>{plan.description && <p>{plan.description}</p>}{Array.isArray(plan.features) && plan.features.length > 0 && <ul>{plan.features.map((feature, index) => <li key={index}>{feature}</li>)}</ul>}</article>)}</div>}
        </section>
        <section className="model-form-section" style={{ marginTop: 24 }}>
          <h2>Escorts managed by this agency</h2>
          {listings.length === 0
            ? <div className="empty-state"><p>You have not added any escort profiles yet.</p><p>Use “Add escort profile” to create the first listing under your agency.</p></div>
            : <div className="model-form-grid">{listings.map(listing => <article key={listing.id} className="auth-card" style={{ display: "flex", gap: 14, alignItems: "center" }}>
                {listing.media?.[0]?.url && <img src={listing.media[0].url} alt="" style={{ width: 76, height: 88, objectFit: "cover", borderRadius: 8 }} />}
                <div><strong>{listing.name}</strong>
                  <p>{listing.area}, {listing.county}</p>
                  <span className="eyebrow">{listing.status}{listing.isPublished ? " · PUBLISHED" : " · NOT PUBLISHED"}</span>
                  <p><Link href={"/escort/" + listing.slug}>View profile</Link></p>
                </div>
              </article>)}</div>}
        </section>
      </div>
    </section>
  </main>;
}
