"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { upload } from "@vercel/blob/client";
import ProfileDetailTabs from "@/components/ProfileDetailTabs";

function getPlanTier(plan) {
  const priority = Number(plan?.priority || 0);
  if (priority >= 2 || /vip/i.test(plan?.slug || plan?.name || "")) return "VIP";
  if (priority >= 1 || plan?.featuredPlacement || /standard|premium/i.test(plan?.slug || plan?.name || "")) return "PREMIUM";
  return "REGULAR";
}

const statusLabels = {
  DRAFT: "Draft",
  PENDING: "Pending review",
  APPROVED: "Published",
  REJECTED: "Rejected",
  SUSPENDED: "Suspended",
};


const MAX_MEDIA_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_MEDIA_VIDEO_BYTES = 200 * 1024 * 1024;

async function compressDashboardImage(file) {
  if (!file.type.startsWith("image/") || file.size > MAX_MEDIA_IMAGE_BYTES) throw new Error("Each image must be 2 MB or smaller.");
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const blob = await new Promise((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Image compression failed.")), "image/webp", 0.82));
  if (blob.size > MAX_MEDIA_IMAGE_BYTES) throw new Error("Compressed image exceeds 2 MB. Choose a smaller image.");
  return new File([blob], file.name.replace(/\\.[^.]+$/, "") + ".webp", { type: "image/webp" });
}

async function compressDashboardVideo(file) {
  if (!file.type.startsWith("video/") || file.size > MAX_MEDIA_VIDEO_BYTES) throw new Error("Each video must be 200 MB or smaller.");
  if (typeof MediaRecorder === "undefined") throw new Error("This browser cannot compress video. Use a recent Chrome browser.");
  const sourceUrl = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.preload = "metadata";
  video.playsInline = true;
  video.src = sourceUrl;
  try {
    await new Promise((resolve, reject) => { video.onloadedmetadata = resolve; video.onerror = () => reject(new Error("The selected video could not be read.")); });
    const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(2, Math.round(video.videoWidth * scale / 2) * 2);
    canvas.height = Math.max(2, Math.round(video.videoHeight * scale / 2) * 2);
    const ctx = canvas.getContext("2d");
    const sourceStream = video.captureStream?.();
    if (!sourceStream) throw new Error("Video compression is not supported in this browser.");
    const stream = canvas.captureStream(24);
    sourceStream.getAudioTracks().forEach(track => stream.addTrack(track));
    const mimeType = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find(type => MediaRecorder.isTypeSupported(type));
    if (!mimeType) throw new Error("WebM video compression is not supported in this browser.");
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 1200000, audioBitsPerSecond: 96000 });
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    const stopped = new Promise((resolve, reject) => { recorder.onerror = () => reject(new Error("Video compression failed.")); recorder.onstop = resolve; });
    recorder.start(250);
    await video.play();
    await new Promise(resolve => {
      const draw = () => {
        if (video.ended || video.paused) return resolve();
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        requestAnimationFrame(draw);
      };
      draw();
      video.onended = resolve;
    });
    if (!video.ended) video.pause();
    recorder.stop();
    await stopped;
    const blob = new Blob(chunks, { type: "video/webm" });
    if (!blob.size || blob.size > MAX_MEDIA_VIDEO_BYTES) throw new Error("Compressed video must be smaller than 200 MB.");
    return new File([blob], file.name.replace(/\\.[^.]+$/, "") + ".webm", { type: "video/webm" });
  } finally {
    video.pause();
    video.src = "";
    URL.revokeObjectURL(sourceUrl);
  }
}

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
  const [paymentStage, setPaymentStage] = useState("");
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
        // Load adverts independently so a plans API failure never hides the user's adverts.
        const [listingResult, planResult] = await Promise.allSettled([
          apiRequest("/users/me/listings"),
          apiRequest("/subscriptions/plans"),
        ]);
        if (!active) return;
        if (listingResult.status === "fulfilled") {
          setListings(Array.isArray(listingResult.value.listings) ? listingResult.value.listings : []);
        } else {
          throw listingResult.reason;
        }
        if (planResult.status === "fulfilled") {
          const value = planResult.value;
          setPlans(Array.isArray(value) ? value : Array.isArray(value?.plans) ? value.plans : []);
        } else {
          setPlans([]);
          setPaymentMessage("Your adverts are loaded, but subscription plans are temporarily unavailable. Please refresh later.");
        }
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
    const subscription = listing.subscriptions?.find(item => item.status === "ACTIVE" && item.expiresAt && new Date(item.expiresAt) > new Date());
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
        const processedFile = isImage ? await compressDashboardImage(file) : await compressDashboardVideo(file);
        const ext = isImage ? "webp" : "webm";
        const pathname = `model-profiles/${user.id}/${kind}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const blob = await upload(pathname, processedFile, {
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
    setPayingListingId(listing.id); setPaymentStage("sending"); setPaymentMessage("");
    try {
      const result = await apiRequest("/subscriptions/checkout", { method: "POST", body: JSON.stringify({ listingId: listing.id, planId: selectedPlanId, phoneNumber: paymentPhone || listing.phone }) });
      setPaymentMessage(result.message || "M-Pesa payment request sent. Complete the prompt on your phone.");
      setWaitingListingId(listing.id);
      setPaymentStage("waiting");
      setAwaitingPayment(true);
    } catch (err) { setPaymentStage("failed"); setPaymentMessage(err.message || "Could not start payment."); }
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
        const paid = nextListings.some(item => item.id === waitingListingId && item.subscriptions?.some(sub => sub.status === "ACTIVE" && sub.expiresAt && new Date(sub.expiresAt) > new Date()));
        if (paid) { setPaymentMessage("Payment confirmed. Your advert subscription is active."); setPaymentStage("confirmed"); setAwaitingPayment(false); setWaitingListingId(""); }
      } catch {}
    }, 5000);
    return () => { active = false; clearInterval(timer); };
  }, [awaitingPayment, waitingListingId]);

  const hasActiveSubscription = (listing) => Boolean(listing.subscriptions?.some(item =>
    item.status === "ACTIVE" && item.expiresAt && new Date(item.expiresAt) > new Date()
  ));
  const counts = {
    total: listings.length,
    live: listings.filter((item) => item.isPublished && hasActiveSubscription(item)).length,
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
    {(payingListingId || awaitingPayment) && <div className="nh-payment-overlay" role="dialog" aria-modal="true" aria-live="polite" aria-label="M-Pesa payment status">
      <div className="nh-payment-dialog">
        <div className="nh-payment-orbit"><span></span><span></span><span></span><div className="nh-payment-phone">KSh</div></div>
        <div className="eyebrow">SECURE M-PESA CHECKOUT</div>
        <h2>{paymentStage === "sending" ? "Starting your payment" : "Complete payment on your phone"}</h2>
        <p>{paymentStage === "sending" ? "Connecting securely to M-Pesa and sending your payment prompt…" : "Check your phone for the STK prompt, enter your M-Pesa PIN, and keep this page open while we confirm your payment."}</p>
        <div className="nh-payment-steps">
          <div className="is-complete"><span>✓</span><small>Request sent</small></div>
          <div className={paymentStage === "waiting" ? "is-current" : ""}><span className="nh-payment-step-dot"></span><small>Waiting for PIN</small></div>
          <div><span className="nh-payment-step-dot"></span><small>Confirming</small></div>
        </div>
        <div className="nh-payment-progress"><span></span></div>
        <small className="nh-payment-footnote">Do not close this page. Your advert activates after Safaricom confirms the transaction.</small>
        <button type="button" className="button outline" onClick={() => { setAwaitingPayment(false); setWaitingListingId(""); setPaymentStage(""); }}>Close status</button>
      </div>
    </div>}

      {plans.length > 0 && <section className="model-plan-guide" aria-labelledby="model-plan-guide-title">
        <div className="model-dashboard-section-heading"><div><span className="eyebrow">GROW YOUR VISIBILITY</span><h2 id="model-plan-guide-title">Subscription plans &amp; benefits</h2><p>Choose the visibility level that fits your advert. Higher tiers appear first in Explore.</p></div></div>
        <div className="model-plan-guide-grid">
          {[...plans].sort((a,b)=>({VIP:0,PREMIUM:1,REGULAR:2}[getPlanTier(a)]-({VIP:0,PREMIUM:1,REGULAR:2}[getPlanTier(b)]))).map(plan=>{
            const tier=getPlanTier(plan);
            return <article className={"model-plan-guide-card tier-card-"+tier.toLowerCase()} key={plan.id}>
              <span className={"listing-tier-badge tier-"+tier.toLowerCase()}>{tier}</span>
              <h3>{plan.name}</h3><p className="model-plan-guide-description">{plan.description || "Advert subscription plan"}</p>
              <strong className="model-plan-price">Ksh {Number(plan.priceKsh).toLocaleString()} <small>/ {plan.durationDays} days</small></strong>
              <ul><li>{plan.maxActiveAdverts} active advert{plan.maxActiveAdverts===1?"":"s"}</li><li>{plan.maxGalleryImages} gallery photos</li><li>{plan.maxVideos} videos</li><li>{plan.featuredPlacement?"Featured placement":"Standard placement"}</li>{(plan.features||[]).map((feature,index)=><li key={index}>{feature}</li>)}</ul>
              <p className="model-plan-placement">{tier==="VIP"?"Displayed first in Explore":tier==="PREMIUM"?"Displayed after VIP listings":"Displayed after VIP and Premium listings"}</p>
            </article>;
          })}
        </div>
      </section>}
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
              <span className={"model-advert-status " + (hasActiveSubscription(listing) ? "status-approved" : "status-suspended")}>{hasActiveSubscription(listing) ? "Active" : "Inactive"}</span>
              <details className="model-advert-preview">
                <summary>Preview advert</summary>
                <div className="model-advert-preview-content nh-reference-profile model-owner-preview">
                  <section className="nh-profile-intro">
                    <div className="nh-profile-photo">
                      {listing.media?.find(item => item.type === "IMAGE")?.url
                        ? <img src={listing.media.find(item => item.type === "IMAGE").url} alt={listing.name + " profile photo"} />
                        : <div className="nh-no-profile-photo">No profile photo</div>}
                    </div>
                    <div className="nh-profile-intro-copy">
                      <h1>{listing.name}</h1>
                      {listing.shortDescription && <p className="nh-reference-description">{listing.shortDescription}</p>}
                      {listing.description && <p className="nh-reference-description">{listing.description}</p>}
                      <p className="nh-reference-phone">{listing.phone || "Phone not provided"}</p>
                      <p className="nh-profile-location">⌖ {[listing.area, listing.county].filter(Boolean).join(", ") || "Location not provided"}</p>
                      <div className="model-preview-owner-status">
                        <span className={"model-advert-status " + (hasActiveSubscription(listing) ? "status-approved" : "status-suspended")}>{hasActiveSubscription(listing) ? "Active" : "Inactive — Payment required"}</span>
                        <span>{statusLabels[listing.status] || listing.status}</span>
                      </div>
                    </div>
                  </section>
                  <ProfileDetailTabs
                    profile={{
                      name: listing.name,
                      age: listing.age ? `${listing.age} years old` : "",
                      from: listing.nationality,
                      interestedIn: listing.interestedIn,
                      gender: listing.gender,
                      orientation: listing.orientation,
                      bodyType: listing.bodyType,
                      height: listing.heightCm ? `${listing.heightCm} cm` : "",
                      weight: listing.weightKg ? `${listing.weightKg} kg` : "",
                      county: listing.county,
                      area: listing.area,
                      workingHours: listing.workingHours,
                      services: listing.services,
                      availableDays: listing.workingDays,
                    }}
                    photos={listing.media?.filter(item => item.type === "IMAGE").map(item => item.url) || []}
                    videos={listing.media?.filter(item => item.type === "VIDEO") || []}
                    hideDisclaimer
                  />
                  <p className="model-subscription-notice model-preview-payment-notice" role="note">
                    {hasActiveSubscription(listing)
                      ? "Owner preview. This advert has an active subscription; public publication still depends on approval."
                      : "Owner preview only. This advert is inactive and is not visible to the public until payment is completed and any required approval is granted."}
                  </p>
                </div>            </details>
              <span className={"model-advert-status status-" + String(listing.status).toLowerCase()}>{statusLabels[listing.status] || listing.status}</span>
              {!hasActiveSubscription(listing) && <p className="model-subscription-notice" role="note">This advert will remain inactive and will not be visible on Explore or the public Videos directory until you complete payment for a subscription plan. Approval may also be required before it is published.</p>}
              {(() => {
                const subscription = listing.subscriptions?.find(item => item.status === "ACTIVE" && item.expiresAt && new Date(item.expiresAt) > new Date()) || listing.subscriptions?.[0];
                return subscription ? <p className="model-subscription-summary">{subscription.plan?.name} · {subscription.status}{subscription.expiresAt ? " · Expires " + new Date(subscription.expiresAt).toLocaleDateString() : ""}</p> : null;
              })()}
              {(() => {
                const subscription = listing.subscriptions?.find(item => item.status === "ACTIVE" && item.expiresAt && new Date(item.expiresAt) > new Date());
                const plan = subscription?.plan;
                const active = Boolean(subscription);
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
              <div className="model-advert-payment"><label htmlFor={"advert-plan-" + listing.id}>Choose subscription plan</label><select id={"advert-plan-" + listing.id} defaultValue=""><option value="" disabled>Select a plan</option>{plans.map(plan => <option key={plan.id} value={plan.id}>{getPlanTier(plan)} · {plan.name} · Ksh {Number(plan.priceKsh).toLocaleString()} / {plan.durationDays} days</option>)}</select><input aria-label="M-Pesa phone number" value={paymentPhone} onChange={event => setPaymentPhone(event.target.value)} placeholder="M-Pesa number (e.g. 07...)" /><button type="button" className="button primary" disabled={payingListingId === listing.id || !plans.length} onClick={() => startCheckout(listing)}>{payingListingId === listing.id ? "Sending prompt..." : "Choose plan & pay"}</button><small>Payment is confirmed by M-Pesa. Your advert becomes public only after approval and successful payment.</small></div>
              <small>Updated {new Date(listing.updatedAt).toLocaleDateString()}</small>
            </div>
          </article>)}
        </div>}
      </section>
    </>}

    <style jsx global>{`
      .nh-payment-overlay{position:fixed;inset:0;z-index:1200;display:grid;place-items:center;padding:20px;background:rgba(17,17,24,.72);backdrop-filter:blur(7px)}
      .nh-payment-dialog{width:min(100%,440px);padding:30px 26px;border-radius:22px;background:#fff;color:#25232a;text-align:center;box-shadow:0 24px 80px rgba(0,0,0,.28);animation:nhPaymentEnter .35s ease-out}
      .nh-payment-dialog h2{font-size:23px;margin:12px 0 8px}.nh-payment-dialog p{color:#68636b;line-height:1.6;margin:0 auto 22px;max-width:340px}
      .nh-payment-orbit{width:86px;height:86px;margin:0 auto 18px;position:relative;display:grid;place-items:center;border:1px solid #f5c4d8;border-radius:50%;animation:nhPaymentBreathe 2s ease-in-out infinite}
      .nh-payment-orbit span{position:absolute;inset:7px;border:2px solid transparent;border-top-color:#d81b60;border-radius:50%;animation:nhPaymentSpin 1.2s linear infinite}
      .nh-payment-orbit span:nth-child(2){inset:-2px;border-top-color:transparent;border-right-color:#f0a0bf;animation-duration:2s;animation-direction:reverse}
      .nh-payment-orbit span:nth-child(3){inset:15px;border-top-color:transparent;border-bottom-color:#d81b60;animation-duration:1.7s}
      .nh-payment-phone{width:42px;height:42px;border-radius:13px;background:#fce8f0;color:#bd1552;font-weight:800;display:grid;place-items:center;font-size:13px}
      .nh-payment-steps{display:flex;justify-content:space-between;gap:8px;margin:22px 0 12px}
      .nh-payment-steps>div{display:grid;justify-items:center;gap:7px;flex:1;color:#a19aa1}.nh-payment-steps span{width:25px;height:25px;border:1px solid #ded9de;border-radius:50%;display:grid;place-items:center;font-size:12px}
      .nh-payment-steps .is-complete{color:#16834b}.nh-payment-steps .is-complete span{background:#e5f6ed;border-color:#16834b}
      .nh-payment-steps .is-current{color:#d81b60}.nh-payment-steps .is-current span{border:3px solid #f3b7ce;border-top-color:#d81b60;animation:nhPaymentSpin 1s linear infinite}
      .nh-payment-steps small{font-size:11px;font-weight:650}
      .nh-payment-progress{height:5px;border-radius:10px;background:#f1edf0;overflow:hidden;margin:14px 0 18px}.nh-payment-progress span{display:block;width:35%;height:100%;border-radius:10px;background:#d81b60;animation:nhPaymentProgress 1.8s ease-in-out infinite}
      .nh-payment-footnote{display:block;color:#827b83;line-height:1.5;margin-bottom:18px}
      @keyframes nhPaymentSpin{to{transform:rotate(360deg)}}@keyframes nhPaymentBreathe{50%{transform:scale(1.05)}}@keyframes nhPaymentProgress{0%{transform:translateX(-110%)}100%{transform:translateX(320%)}}@keyframes nhPaymentEnter{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}
      @media(prefers-reduced-motion:reduce){.nh-payment-orbit,.nh-payment-orbit span,.nh-payment-progress span{animation:none}}
    `}</style>
  </main>;
}
