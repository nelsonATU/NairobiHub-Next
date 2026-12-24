"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

const statusLabels = {
  DRAFT: "Draft",
  PENDING: "Pending review",
  APPROVED: "Published",
  REJECTED: "Rejected",
  SUSPENDED: "Suspended",
};

export default function ModelDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const session = await apiRequest("/auth/me");
        if (!active) return;
        if (session.user?.role !== "MODEL") {
          router.replace(session.user?.role === "USER" ? "/model/apply" : "/");
          return;
        }
        setUser(session.user);
        const result = await apiRequest("/users/me/listings");
        if (active) setListings(Array.isArray(result.listings) ? result.listings : []);
      } catch (err) {
        if (active) {
          if (/authentication|required|session/i.test(err.message || "")) router.replace("/signin");
          else setError(err.message || "Unable to load your adverts.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [router]);

  const counts = {
    total: listings.length,
    live: listings.filter((item) => item.status === "APPROVED").length,
    pending: listings.filter((item) => item.status === "PENDING").length,
  };

  return <main className="page-content">
    <div className="eyebrow">MODEL ACCOUNT</div>
    <div className="model-dashboard-heading">
      <div><h1>Model dashboard</h1><p className="lead">Manage your NairobiHub adverts and track their status.</p></div>
      <Link className="button primary" href="/model/advert/new">Create advert</Link>
    </div>
    {user && <p className="model-dashboard-welcome">Signed in as <strong>{user.name || user.email}</strong></p>}
    {error && <p className="model-form-error" role="alert">{error}</p>}
    {loading ? <div className="empty-state"><p>Loading your adverts...</p></div> : <>
      <div className="model-dashboard-stats">
        <article><span>Total adverts</span><strong>{counts.total}</strong></article>
        <article><span>Published</span><strong>{counts.live}</strong></article>
        <article><span>Pending review</span><strong>{counts.pending}</strong></article>
      </div>
      <section className="model-dashboard-section">
        <div className="model-dashboard-section-heading"><h2>Your adverts</h2><span>{listings.length} total</span></div>
        {listings.length === 0 ? <div className="empty-state">
          <h2>No adverts yet</h2>
          <p>Your adverts will appear here once you have submitted them. You can track review and publication status from this dashboard.</p>
          <Link className="button primary" href="/model/advert/new">Create your first advert</Link>
        </div> : <div className="model-advert-list">
          {listings.map((listing) => <article className="model-advert-card" key={listing.id}>
            {listing.media?.[0]?.url ? <img src={listing.media[0].url} alt="" /> : <div className="model-advert-placeholder">NH</div>}
            <div className="model-advert-info">
              <h3>{listing.name}</h3>
              <p>{[listing.area, listing.county].filter(Boolean).join(", ")}</p>
              {listing.shortDescription && <p>{listing.shortDescription}</p>}
              <span className={"model-advert-status status-" + String(listing.status).toLowerCase()}>{statusLabels[listing.status] || listing.status}</span>
            </div>
            <div className="model-advert-actions">
              {listing.status === "APPROVED" && <Link href={"/author/" + listing.slug}>View advert</Link>}
              <small>Updated {new Date(listing.updatedAt).toLocaleDateString()}</small>
            </div>
          </article>)}
        </div>}
      </section>
    </>}
  </main>;
}
