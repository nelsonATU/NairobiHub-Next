"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { upload } from "@vercel/blob/client";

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
  const [plans, setPlans] = useState([]);
  const [paymentPhone, setPaymentPhone] = useState("");
  const [payingListingId, setPayingListingId] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");
  const [awaitingPayment, setAwaitingPayment] = useState(false);
  const [waitingListingId, setWaitingListingId] = useState("");
  const [mediaBusyListingId, setMediaBusyListingId] = useState("");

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
        const [result, planResult] = await Promise.all([apiRequest("/users/me/listings"), apiRequest("/subscriptions/plans")]);
        if (active) { setListings(Array.isArray(result.listings) ? result.listings : []); setPlans(Array.isArray(planResult) ? planResult : []); }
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

  async function addAdvertMedia(listing, files, type) {
    if (!files?.length) return;
    const subscription = listing.subscriptions?.[0];
    const plan = subscription?.plan;
    if (subscription?.status !== "ACTIVE" || !subscription.expiresAt || new Date(subscription.expiresAt) <= new Date()) {
      setPaymentMessage("Activate or renew your subscription before uploading additional media.");
      return;
    }
    const imageCount = listing.media?.filter(item => item.type === "IMAGE").length || 0;
    const galleryCount = Math.max(0, imageCount - 1);
    const videoCount = listing.media?.filter(item => item.type === "VIDEO").length || 0;
    const remaining = type === "IMAGE"
      ? Math.max(0, (plan?.maxGalleryImages || 0) - galleryCount)
      : Math.max(0, (plan?.maxVideos || 0) - videoCount);
    if (files.length > remaining) {
      setPaymentMessage(`Your ${plan?.name || "current"} plan has room for only ${remaining} more ${type === "IMAGE" ? "gallery image(s)" : "video(s)"}.`);
      return;
    }
    setMediaBusyListingId(listing.id);
    setPaymentMessage("");
    try {
      for (const file of files) {
        const isImage = type === "IMAGE";
        if (isImage && (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024)) {
          throw new Error("Each additional image must be an image file no larger than 2 MB.");
        }
        if (!isImage && (!file.type.startsWith("video/") || file.size > 200 * 1024 * 1024)) {
          throw new Error("Each video must be a video file no larger than 200 MB.");
        }
        const kind = isImage ? "image" : "video";
        const ext = file.name.split(".").pop()?.toLowerCase() || (isImage ? "webp" : "mp4");
        const pathname = `model-profiles/${user.id}/${kind}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const blob = await upload(pathname, file, {
          access: "public",
          handleUploadUrl: "/api/blob/upload",
          clientPayload: JSON.stringify({ kind }),
        });
        await apiRequest(`/listings/${listing.id}/media`, {
          method: "POST",
          body: JSON.stringify({ url: blob.url, type }),
        });
      }
      const result = await apiRequest("/users/me/listings");
      setListings(Array.isArray(result.listings) ? result.listings : []);
      setPaymentMessage(type === "IMAGE" ? "Gallery images uploaded successfully." : "Videos uploaded successfully. They will appear in the public Videos directory while your subscription is active.");
    } catch (err) {
      setPaymentMessage(err.message || "Media upload failed.");
      const result = await apiRequest("/users/me/listings").catch(() => null);
      if (result) setListings(Array.isArray(result.listings) ? result.listings : []);
    } finally {
      setMediaBusyListingId("");
    }
  }

  async function startCheckout(listing) {
    const selectedPlanId = document.getElementById("advert-plan-" + listing.id)?.value;
    if (!selectedPlanId) { setPaymentMessage("Choose a subscription plan first."); return; }
    setPayingListingId(listing.id); setPaymentMessage("");
    try {
      const result = await apiRequest("/subscriptions/checkout", { method: "POST", body: JSON.stringify({ listingId: listing.id, planId: selectedPlanId, phoneNumber: paymentPhone || listing.phone }) });
      setPaymentMessage(result.message || "M-Pesa payment request sent. Complete the prompt on your phone.");
      setWaitingListingId(listing.id);
      setAwaitingPayment(true);
    } catch (err) { setPaymentMessage(err.message || "Could not start payment."); }
    finally { setPayingListingId(""); }
  }

  useEffect(() => {
    if (!awaitingPayment) return;
    let active = true;
    const timer = setInterval(async () => {
      try {
        const result = await apiRequest("/users/me/listings");
        if (!active) return;
        const nextListings = Array.isArray(result.listings) ? result.listings : [];
        setListings(nextListings);
        const paid = nextListings.some(item => item.id === waitingListingId && item.subscriptions?.[0]?.status === "ACTIVE");
        if (paid) { setPaymentMessage("Payment confirmed. Your advert subscription is active."); setAwaitingPayment(false); setWaitingListingId(""); }
      } catch {}
    }, 5000);
    return () => { active = false; clearInterval(timer); };
  }, [awaitingPayment, waitingListingId]);

  const counts = {
    total: listings.length,
    live: listings.filter((item) => item.isPublished).length,
    pending: listings.filter((item) => item.status === "PENDING").length,
  };

  return <main className="page-content">
    <div className="eyebrow">MODEL ACCOUNT</div>
    <div className="model-dashboard-heading">
      <div><h1>Model dashboard</h1><p className="lead">Manage your NairobiHub adverts and track their status.</p></div>
    </div>
    {user && <p className="model-dashboard-welcome">Signed in as <strong>{user.name || user.email}</strong></p>}
    {error && <p className="model-form-error" role="alert">{error}</p>}
    {loading ? <div className="empty-state"><p>Loading your adverts...</p></div> : <>
      <div className="model-dashboard-stats">
        <article><span>Total adverts</span><strong>{counts.total}</strong></article>
        <article><span>Active adverts</span><strong>{counts.live}</strong></article>
        <article><span>Pending review</span><strong>{counts.pending}</strong></article>
      </div>
      {paymentMessage && <p className="model-form-error" role="status">{paymentMessage}</p>}
      <section className="model-dashboard-section">
        <div className="model-dashboard-section-heading"><h2>Your adverts</h2><span>{listings.length} total</span></div>
        {listings.length === 0 ? <div className="empty-state">
          <h2>No adverts yet</h2>
          <p>Your adverts will appear here once you have submitted them. You can track review and publication status from this dashboard.</p>
        </div> : <div className="model-advert-list">
          {listings.map((listing) => <article className="model-advert-card" key={listing.id}>
            {listing.media?.[0]?.url ? <img src={listing.media[0].url} alt="" /> : <div className="model-advert-placeholder">NH</div>}
            <div className="model-advert-info">
              <h3>{listing.name}</h3>
              <p>{[listing.area, listing.county].filter(Boolean).join(", ")}</p>
              {listing.shortDescription && <p>{listing.shortDescription}</p>}
              <span className={"model-advert-status status-" + String(listing.status).toLowerCase()}>{statusLabels[listing.status] || listing.status}</span>
              <span className={"model-advert-status " + (listing.isPublished ? "status-approved" : "status-suspended")}>{listing.isPublished ? "Subscription active · Public" : "Not public · Subscription required"}</span>
              {listing.subscriptions?.[0] && <p className="model-subscription-summary">{listing.subscriptions[0].plan?.name} · {listing.subscriptions[0].status}{listing.subscriptions[0].expiresAt ? " · Expires " + new Date(listing.subscriptions[0].expiresAt).toLocaleDateString() : ""}</p>}
              {(() => {
                const subscription = listing.subscriptions?.[0];
                const plan = subscription?.plan;
                const active = subscription?.status === "ACTIVE" && subscription.expiresAt && new Date(subscription.expiresAt) > new Date();
                const images = listing.media?.filter(item => item.type === "IMAGE").length || 0;
                const gallery = Math.max(0, images - 1);
                const videos = listing.media?.filter(item => item.type === "VIDEO").length || 0;
                return <div className="model-subscription-media">
                  <strong>Media allowance</strong>
                  <p>Gallery images: {gallery} / {plan?.maxGalleryImages ?? 0} · Videos: {videos} / {plan?.maxVideos ?? 0}</p>
                  {active ? <>
                    <label>Upload additional photos<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={mediaBusyListingId === listing.id || gallery >= plan.maxGalleryImages} onChange={event => { const files = Array.from(event.target.files || []); event.target.value = ""; addAdvertMedia(listing, files, "IMAGE"); }} /></label>
                    <label>Upload videos<input type="file" accept="video/mp4,video/webm,video/quicktime" multiple disabled={mediaBusyListingId === listing.id || videos >= plan.maxVideos} onChange={event => { const files = Array.from(event.target.files || []); event.target.value = ""; addAdvertMedia(listing, files, "VIDEO"); }} /></label>
                    {mediaBusyListingId === listing.id && <small>Uploading media…</small>}
                  </> : <small>Activate a subscription to upload additional photos and videos.</small>}
                </div>;
              })()}
            </div>
            <div className="model-advert-actions">
              {listing.isPublished && <Link href={"/author/" + listing.slug}>View advert</Link>}
              <div className="model-advert-payment"><label htmlFor={"advert-plan-" + listing.id}>Choose subscription plan</label><select id={"advert-plan-" + listing.id} defaultValue=""><option value="" disabled>Select a plan</option>{plans.map(plan => <option key={plan.id} value={plan.id}>{plan.name} · Ksh {Number(plan.priceKsh).toLocaleString()} / {plan.durationDays} days</option>)}</select><input aria-label="M-Pesa phone number" value={paymentPhone} onChange={event => setPaymentPhone(event.target.value)} placeholder="M-Pesa number (e.g. 07...)" /><button type="button" className="button primary" disabled={payingListingId === listing.id || !plans.length} onClick={() => startCheckout(listing)}>{payingListingId === listing.id ? "Sending prompt..." : "Choose plan & pay"}</button><small>Payment is confirmed by M-Pesa. Your advert becomes public only after approval and successful payment.</small></div>
              <small>Updated {new Date(listing.updatedAt).toLocaleDateString()}</small>
            </div>
          </article>)}
        </div>}
      </section>
    </>}
  </main>;
}
