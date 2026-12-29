"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import "./agency-dashboard.css";

export default function AgencyDashboardPage() {
  const [agency, setAgency] = useState(null);
  const [listings, setListings] = useState([]);
  const [plans, setPlans] = useState([]);
  const [subscriptionData, setSubscriptionData] = useState({ current: null, subscriptions: [] });
  const [phoneNumber, setPhoneNumber] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("");
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [paymentUi, setPaymentUi] = useState(null);
  const [paymentSecondsLeft, setPaymentSecondsLeft] = useState(120);

  const loadDashboard = useCallback(async () => {
    // Keep agency details and plan catalogue visible even if an older backend
    // deployment does not yet expose the subscription-status endpoint.
    const results = await Promise.allSettled([
      apiRequest("/agencies/mine"),
      apiRequest("/agencies/mine/listings"),
      apiRequest("/subscriptions/agency-plans"),
      apiRequest("/subscriptions/agency/mine"),
    ]);
    const agencyResult = results[0].status === "fulfilled" ? results[0].value : null;
    if (!agencyResult?.agency) {
      throw new Error(results[0].status === "rejected"
        ? results[0].reason?.message || "Could not load your agency."
        : "No agency is associated with this account.");
    }
    setAgency(agencyResult.agency);
    setPhoneNumber(current => current || agencyResult.agency?.phone || "");
    setListings(results[1].status === "fulfilled" && Array.isArray(results[1].value.listings)
      ? results[1].value.listings : []);
    setPlans(results[2].status === "fulfilled" && Array.isArray(results[2].value)
      ? results[2].value : []);
    if (results[3].status === "fulfilled") {
      setSubscriptionData(results[3].value || { current: null, subscriptions: [] });
    }
    const failed = results.findIndex(result => result.status === "rejected");
    if (failed === 2) throw new Error(results[2].reason?.message || "Could not load agency plans.");
  }, []);

  useEffect(() => {
    let active = true;
    loadDashboard().catch(err => { if (active) setError(err.message || "Could not load your agency."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [loadDashboard]);

  useEffect(() => {
    const hasPendingPayment = subscriptionData.subscriptions?.some(item =>
      item.status === "PENDING_PAYMENT" && item.payments?.[0]?.status === "PENDING"
    );
    if (!hasPendingPayment) return undefined;
    const timer = window.setInterval(() => {
      loadDashboard().catch(() => {});
    }, 7000);
    return () => window.clearInterval(timer);
  }, [loadDashboard, subscriptionData.subscriptions]);

  useEffect(() => {
    if (!paymentUi || paymentUi.state !== "waiting") return undefined;
    const startedAt = paymentUi.startedAt;
    const tick = () => {
      const remaining = Math.max(0, 120 - Math.floor((Date.now() - startedAt) / 1000));
      setPaymentSecondsLeft(remaining);
      if (remaining === 0) setPaymentUi(current => current?.startedAt === startedAt ? { ...current, state: "timeout", message: "No M-Pesa confirmation was received within 2 minutes. The request has timed out; check your M-Pesa messages before trying again." } : current);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    const poll = window.setInterval(() => loadDashboard().catch(() => {}), 6000);
    return () => { window.clearInterval(timer); window.clearInterval(poll); };
  }, [paymentUi, loadDashboard]);

  useEffect(() => {
    if (!paymentUi || paymentUi.state !== "waiting") return;
    const payment = subscriptionData.subscriptions?.[0]?.payments?.[0];
    if (!payment) return;
    if (["FAILED", "CANCELLED", "EXPIRED", "REJECTED"].includes(payment.status)) {
      setPaymentUi(current => current?.state === "waiting" ? { ...current, state: "failed", message: payment.failureReason || payment.resultDescription || "The M-Pesa payment was not completed. Please try again." } : current);
    } else if (["SUCCESS", "PAID", "COMPLETED"].includes(payment.status) || subscriptionData.current?.status === "ACTIVE") {
      setPaymentUi(current => current?.state === "waiting" ? { ...current, state: "success", message: "Payment confirmed. Your agency subscription is active." } : current);
    }
  }, [paymentUi, subscriptionData]);

  async function refreshSubscription() {
    setRefreshing(true);
    setError("");
    try {
      await loadDashboard();
      setNotice("Subscription status refreshed.");
    } catch (err) {
      setError(err.message || "Could not refresh subscription status.");
    } finally {
      setRefreshing(false);
    }
  }

  async function startPayment(plan) {
    setSelectedPlan(plan.id);
    setPaying(true);
    setError("");
    setNotice("");
    try {
      const result = await apiRequest("/subscriptions/agency-checkout", {
        method: "POST",
        body: JSON.stringify({ planId: plan.id, phoneNumber }),
      });
      setNotice(result.message || "M-Pesa request accepted. Check your phone and enter your PIN.");
      setPaymentUi({ state: "waiting", startedAt: Date.now(), planName: plan.name, message: "Check your phone and enter your M-Pesa PIN to approve the payment." });
      // Daraja callbacks are asynchronous; refresh status automatically while
      // the payment remains pending so the agency does not need to keep tapping.
      await loadDashboard();
    } catch (err) {
      const message = err.message || "M-Pesa payment could not be started.";
      setError(message);
      setPaymentUi({ state: "failed", planName: plan.name, message });
    } finally {
      setPaying(false);
      setSelectedPlan("");
    }
  }

  if (loading) return <main className="page-content agency-dashboard"><div className="empty-state">Loading agency dashboard...</div></main>;
  if (error && !agency) return <main className="page-content agency-dashboard"><section className="agency-panel"><h1>Agency dashboard</h1><p className="agency-error">{error}</p><Link className="button primary" href="/agency/create">Register an agency</Link></section></main>;
  if (!agency) return null;

  const activeSubscription = subscriptionData.current;
  const latestPayment = subscriptionData.subscriptions?.[0]?.payments?.[0];
  const activeCount = listings.filter(item => item.status === "APPROVED" && item.isPublished).length;

  return <main className="page-content agency-dashboard">
    <section className="agency-shell">
      <div className="agency-cover">
        {agency.bannerImageUrl ? <img src={agency.bannerImageUrl} alt={agency.name + " banner"} /> : <span>Agency banner not set</span>}
      </div>
      <div className="agency-content">
        <div className="agency-heading">
          <div><div className="eyebrow">AGENCY MANAGEMENT</div><h1>{agency.name}</h1><p>{agency.area || "Location not set"}{agency.county ? ", " + agency.county + " County" : ""}</p></div>
          <Link className="button primary" href="/agency/escorts/new">Add escort profile</Link>
        </div>
        {agency.description && <p className="agency-description">{agency.description}</p>}

        <div className="agency-stats">
          <div><strong>{listings.length}</strong><span>Agency profiles</span></div>
          <div><strong>{activeCount}</strong><span>Approved and published</span></div>
          <div><strong>{listings.length - activeCount}</strong><span>Pending / inactive</span></div>
        </div>

        <section className="agency-section agency-subscription">
          <div className="agency-section-heading"><div><div className="eyebrow">AGENCY BILLING</div><h2>Subscription and M-Pesa payment</h2><p>Choose a plan for your agency. One agency subscription covers the active advert capacity shown on the plan.</p></div>
            <button className="agency-refresh" type="button" onClick={refreshSubscription} disabled={refreshing}>{refreshing ? "Refreshing..." : "Refresh status"}</button>
          </div>
          {activeSubscription ? <div className="agency-active-plan"><div><span className="agency-status">ACTIVE</span><h3>{activeSubscription.plan?.name}</h3><p>Valid until {activeSubscription.expiresAt ? new Date(activeSubscription.expiresAt).toLocaleDateString("en-KE") : "—"}</p></div><strong>KSh {Number(activeSubscription.plan?.priceKsh || 0).toLocaleString("en-KE")}</strong></div>
            : <div className="agency-payment-note"><strong>No active agency subscription</strong><span>Choose a plan below and pay securely through an M-Pesa STK Push. Your agency becomes publicly visible only after Safaricom confirms payment.</span></div>}
          {latestPayment?.status === "PENDING" && <p className="agency-pending">An M-Pesa payment is awaiting confirmation. Complete the prompt on your phone, then tap “Refresh status”.</p>}
          {error && <p className="agency-error" role="alert">{error}</p>}
          {notice && <p className="agency-notice" role="status">{notice}</p>}
          <label className="agency-phone-field">M-Pesa phone number
            <input type="tel" inputMode="tel" autoComplete="tel" placeholder="07XXXXXXXX" value={phoneNumber} onChange={event => setPhoneNumber(event.target.value)} />
            <small>Use the number that should receive the STK Push prompt.</small>
          </label>
          {plans.length === 0 ? <div className="empty-state">No agency plans are currently available. Contact the NairobiHub administrator.</div> : <div className="agency-plan-grid">
            {plans.map(plan => <article key={plan.id} className={"agency-plan-card" + (activeSubscription?.planId === plan.id ? " is-current" : "")}>
              <div className="eyebrow">AGENCY PLAN</div><h3>{plan.name}</h3><div className="agency-price">KSh {Number(plan.priceKsh).toLocaleString("en-KE")}<small> / {plan.durationDays} days</small></div>
              <ul><li>Up to {plan.maxActiveAdverts} active adverts</li><li>{plan.maxGalleryImages} gallery photos per advert</li><li>{plan.maxVideos} videos per advert</li>{Array.isArray(plan.features) && plan.features.map((feature, index) => <li key={index}>{feature}</li>)}</ul>
              {plan.description && <p>{plan.description}</p>}
              <button type="button" className="button primary agency-pay-button" disabled={paying || !phoneNumber.trim()} onClick={() => startPayment(plan)}>{paying && selectedPlan === plan.id ? "Starting M-Pesa..." : activeSubscription?.planId === plan.id ? "Renew with M-Pesa" : "Pay with M-Pesa"}</button>
            </article>)}
          </div>}
        </section>

        <section className="agency-section">
          <div className="agency-section-heading"><div><div className="eyebrow">YOUR DIRECTORY</div><h2>Escorts managed by this agency</h2></div></div>
          {listings.length === 0 ? <div className="empty-state"><p>You have not added any escort profiles yet.</p><p>Use “Add escort profile” to create the first listing under your agency.</p></div>
            : <div className="agency-listing-grid">{listings.map(listing => <article key={listing.id} className="agency-listing-card">
              {listing.media?.[0]?.url && <img src={listing.media[0].url} alt="" />}
              <div className="agency-listing-copy"><strong>{listing.name}</strong><p>{listing.area}, {listing.county}</p><span className="eyebrow">{listing.status}{listing.isPublished ? " · PUBLISHED" : " · NOT PUBLISHED"}</span><Link href={"/escort/" + listing.slug}>View profile</Link></div>
            </article>)}</div>}
        </section>
      </div>
    </section>
    {paymentUi && <div className="agency-payment-overlay" role="presentation">
      <section className={"agency-payment-dialog " + (paymentUi.state === "success" ? "is-success" : paymentUi.state === "failed" ? "is-failed" : paymentUi.state === "timeout" ? "is-timeout" : "")} role="dialog" aria-modal="true" aria-labelledby="agency-payment-title">
        <button type="button" className="agency-payment-close" aria-label="Close payment status" onClick={() => setPaymentUi(null)}>×</button>
        <div className={"agency-payment-animation " + (paymentUi.state === "waiting" || paymentUi.state === "starting" ? "is-animating" : "")}>
          {paymentUi.state === "waiting" || paymentUi.state === "starting" ? <span className="agency-payment-ring" /> : paymentUi.state === "success" ? "✓" : "!"}
        </div>
        <div className="eyebrow">M-PESA AGENCY SUBSCRIPTION</div>
        <h2 id="agency-payment-title">{paymentUi.state === "waiting" ? "Waiting for M-Pesa confirmation" : paymentUi.state === "success" ? "Payment successful" : paymentUi.state === "timeout" ? "Payment request timed out" : "Payment could not be completed"}</h2>
        <p>{paymentUi.message}</p>
        {paymentUi.state === "waiting" && <>
          <div className="agency-payment-countdown"><strong>{Math.floor(paymentSecondsLeft / 60).toString().padStart(2, "0")}:{(paymentSecondsLeft % 60).toString().padStart(2, "0")}</strong><span>Time remaining to receive confirmation</span></div>
          <div className="agency-payment-progress"><span style={{ width: ((paymentSecondsLeft / 120) * 100) + "%" }} /></div>
          <small>Keep this window open while you approve the prompt on your phone.</small>
        </>}
        <button type="button" className="button primary agency-payment-action" onClick={async () => { setPaymentUi(null); if (paymentUi.state === "success" || paymentUi.state === "timeout") await refreshSubscription(); }}>{paymentUi.state === "waiting" ? "Close and check later" : paymentUi.state === "success" ? "Continue to dashboard" : "Close"}</button>
      </section>
    </div>}
  </main>;
}
