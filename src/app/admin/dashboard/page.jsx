"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest } from "../../../lib/api";
import "./admin-dashboard.css";

const sections = [
  ["overview", "Overview", "⌂"],
  ["users", "Users & roles", "♙"],
  ["listings", "Adverts", "▣"],
  ["agencies", "Agencies", "⌂"],
  ["subscriptions", "Plans", "◇"],
  ["payments", "Payments", "↗"],
  ["mpesa", "M-Pesa settings", "▣"],
  ["reports", "Reports", "⚑"],
  ["activity", "Audit activity", "◷"],
];

const money = (value) => new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(Number(value || 0));
const date = (value) => value ? new Date(value).toLocaleDateString("en-KE", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const isListingActive = (item) => item.status === "APPROVED" && item.isPublished && item.subscriptions?.some((subscription) => subscription.status === "ACTIVE" && subscription.expiresAt && new Date(subscription.expiresAt) > new Date());
const titleCase = (value = "") => String(value).replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

export default function AdminDashboardPage() {
  const [section, setSection] = useState("overview");
  const [user, setUser] = useState(null);
  const [data, setData] = useState({ overview: null, analytics: null, users: [], listings: [], agencies: [], plans: [], payments: [] });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const emptyPlanForm = { id: "", name: "", slug: "", description: "", priceKsh: "", durationDays: "30", maxActiveAdverts: "1", maxGalleryImages: "10", maxVideos: "5", featuredPlacement: false, agencyOnly: false, priority: "0", sortOrder: "0", features: "", isActive: true };
  const [planForm, setPlanForm] = useState(emptyPlanForm);
  const [planFilter, setPlanFilter] = useState("all");
  const [mpesaStatus, setMpesaStatus] = useState(null);
  const [mpesaForm, setMpesaForm] = useState({ environment: "sandbox", consumerKey: "", consumerSecret: "", shortcode: "", passkey: "", callbackUrl: "", callbackToken: "" });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const me = await apiRequest("/v1/auth/me");
      if (me?.user?.role !== "SUPER_ADMIN") {
        setUser(me?.user || null);
        setLoading(false);
        return;
      }
      setUser(me.user);
      const requests = await Promise.allSettled([
        apiRequest("/v1/admin/dashboard/overview"),
        apiRequest("/v1/users"),
        apiRequest("/v1/admin/dashboard/listings"),
        apiRequest("/v1/admin/dashboard/agencies"),
        apiRequest("/v1/subscriptions/admin/plans"),
        apiRequest("/v1/admin/dashboard/payments"),
        apiRequest("/v1/admin/dashboard/analytics"),
        apiRequest("/v1/subscriptions/admin/mpesa-settings"),
      ]);
      const value = requests.map((item) => item.status === "fulfilled" ? item.value : null);
      setData({
        overview: value[0] || null,
        analytics: value[6] || null,
        users: Array.isArray(value[1]) ? value[1] : value[1]?.users || [],
        listings: Array.isArray(value[2]) ? value[2] : value[2]?.listings || [],
        agencies: Array.isArray(value[3]) ? value[3] : value[3]?.agencies || [],
        plans: Array.isArray(value[4]) ? value[4] : value[4]?.plans || [],
        payments: Array.isArray(value[5]) ? value[5] : value[5]?.payments || [],
      });
      if (value[7]) { setMpesaStatus(value[7]); setMpesaForm((previous) => ({ ...previous, environment: value[7].environment || "sandbox", shortcode: value[7].shortcode || "", callbackUrl: value[7].callbackUrl || "" })); }
      const failed = requests.find((item) => item.status === "rejected");
      if (failed) setError("Some dashboard data could not be loaded. Check the backend deployment and try refreshing.");
    } catch (e) {
      setError(e.message || "Unable to load the admin dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const source = section === "users" ? data.users : section === "listings" ? data.listings : section === "agencies" ? data.agencies : section === "payments" ? data.payments : [];
    const term = query.trim().toLowerCase();
    if (!term) return source;
    return source.filter((item) => JSON.stringify(item).toLowerCase().includes(term));
  }, [section, query, data]);

  async function act(key, request, success) {
    setBusy(key); setError(""); setNotice("");
    try { await request(); setNotice(success); await load(); }
    catch (e) { setError(e.message || "Action failed."); }
    finally { setBusy(""); }
  }

  async function changeRole(account, role) {
    if (account.id === user?.id) { setError("You cannot change your own super-admin role here."); return; }
    if (!window.confirm(`Change ${account.displayName || account.email || "this account"} to ${titleCase(role)}?`)) return;
    await act(`role-${account.id}`, () => apiRequest(`/v1/users/${account.id}/role`, { method: "PATCH", body: JSON.stringify({ role }) }), "Account role updated.");
  }

  async function moderate(listing, status) {
    await act(`listing-${listing.id}`, () => apiRequest(`/v1/listings/${listing.id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }), `Advert marked ${titleCase(status)}.`);
  }

  async function createPlan(event) {
    event.preventDefault();
    const body = {
      name: planForm.name.trim(),
      slug: planForm.slug.trim() || planForm.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      description: planForm.description,
      priceKsh: Number(planForm.priceKsh),
      durationDays: Number(planForm.durationDays),
      maxActiveAdverts: Number(planForm.maxActiveAdverts),
      maxGalleryImages: Number(planForm.maxGalleryImages),
      maxVideos: Number(planForm.maxVideos),
      featuredPlacement: Boolean(planForm.featuredPlacement),
      agencyOnly: Boolean(planForm.agencyOnly),
      priority: Number(planForm.priority),
      sortOrder: Number(planForm.sortOrder),
      features: planForm.features.split("\n").map((item) => item.trim()).filter(Boolean),
      isActive: Boolean(planForm.isActive),
    };
    const editing = Boolean(planForm.id);
    const requestUrl = editing ? "/v1/subscriptions/admin/plans/" + planForm.id : "/v1/subscriptions/admin/plans";
    await act(editing ? "edit-plan-" + planForm.id : "create-plan", () => apiRequest(requestUrl, { method: editing ? "PATCH" : "POST", body: JSON.stringify(body) }), editing ? "Subscription plan updated." : "Subscription plan created.");
    setPlanForm(emptyPlanForm);
  }

  function editPlan(plan) {
    setPlanForm({
      id: plan.id, name: plan.name || "", slug: plan.slug || "", description: plan.description || "",
      priceKsh: String(plan.priceKsh ?? ""), durationDays: String(plan.durationDays ?? 30),
      maxActiveAdverts: String(plan.maxActiveAdverts ?? 1), maxGalleryImages: String(plan.maxGalleryImages ?? 10),
      maxVideos: String(plan.maxVideos ?? 5), featuredPlacement: Boolean(plan.featuredPlacement),
      agencyOnly: Boolean(plan.agencyOnly), priority: String(plan.priority ?? 0),
      sortOrder: String(plan.sortOrder ?? 0), features: (plan.features || []).join("\n"),
      isActive: Boolean(plan.isActive),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startAgencyPlan() {
    setPlanForm({ ...emptyPlanForm, name: "Agency Starter", slug: "agency-starter", description: "For agencies managing a small team of listings.", priceKsh: "3000", maxActiveAdverts: "5", maxGalleryImages: "10", maxVideos: "3", agencyOnly: true, features: "Agency-managed adverts\nAgency pays for member listings\n30-day subscription", sortOrder: "10" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveMpesaSettings(event) {
    event.preventDefault();
    setBusy("mpesa-settings"); setError(""); setNotice("");
    try {
      const result = await apiRequest("/v1/subscriptions/admin/mpesa-settings", {
        method: "PUT",
        body: JSON.stringify(mpesaForm),
      });
      setMpesaStatus(result);
      setMpesaForm((previous) => ({ ...previous, consumerKey: "", consumerSecret: "", passkey: "", callbackToken: "" }));
      setNotice("M-Pesa settings saved securely. Saved secrets are not displayed again.");
      await load();
    } catch (e) {
      setError(e.message || "Unable to save M-Pesa settings.");
    } finally { setBusy(""); }
  }

  async function togglePlan(plan) {
    await act(`plan-${plan.id}`, () => apiRequest(`/v1/subscriptions/admin/plans/${plan.id}`, { method: "PATCH", body: JSON.stringify({ isActive: !plan.isActive }) }), "Plan status updated.");
  }

  if (loading && !user) return <main className="nh-admin-loading"><span className="nh-admin-spinner" />Loading secure admin workspace…</main>;
  if (!user) return <main className="nh-admin-gate"><section><span className="nh-admin-kicker">NAIROBIHUB CONTROL CENTRE</span><h1>Sign in to continue</h1><p>Administrator authentication is required to access this workspace.</p><Link href="/signin" className="nh-admin-primary">Sign in</Link></section></main>;
  if (user.role !== "SUPER_ADMIN") return <main className="nh-admin-gate"><section><span className="nh-admin-kicker">ACCESS RESTRICTED</span><h1>Super-admin access required</h1><p>This account does not have permission to open the platform control centre.</p><Link href="/" className="nh-admin-primary">Return to NairobiHub</Link></section></main>;

  const metrics = data.overview?.metrics || {};
  const selectedTitle = sections.find(([id]) => id === section)?.[1] || "Overview";

  return <main className="nh-admin-shell">
    <aside className="nh-admin-sidebar">
      <Link href="/" className="nh-admin-brand">Nairobi<span>Hub</span><small>CONTROL CENTRE</small></Link>
      <div className="nh-admin-profile"><span className="nh-admin-avatar">{(user.name || user.email || "A").slice(0, 1).toUpperCase()}</span><div><b>{user.name || "Super administrator"}</b><small>Super administrator</small></div></div>
      <nav className="nh-admin-nav" aria-label="Admin navigation">
        <span className="nh-admin-nav-label">WORKSPACE</span>
        {sections.map(([id, label, icon]) => <button key={id} className={section === id ? "active" : ""} onClick={() => { setSection(id); setQuery(""); }}><i>{icon}</i>{label}{id === "listings" && metrics.pendingListings > 0 && <em>{metrics.pendingListings}</em>}</button>)}
        <Link href="/admin/trending" className="nh-admin-trending-link"><i>▶</i>Trending videos</Link>
      </nav>
      <div className="nh-admin-sidebar-bottom"><Link href="/" className="nh-admin-back">← View public website</Link><button onClick={() => act("logout", () => apiRequest("/v1/auth/logout", { method: "POST" }), "Signed out.")}>Sign out</button></div>
    </aside>

    <section className="nh-admin-main">
      <header className="nh-admin-topbar"><div><span className="nh-admin-kicker">PLATFORM MANAGEMENT</span><h1>{selectedTitle}</h1></div><div className="nh-admin-top-actions"><span className="nh-admin-live"><i /> System workspace</span><button onClick={load} disabled={loading}>↻ Refresh</button></div></header>
      {(error || notice) && <div className={error ? "nh-admin-alert error" : "nh-admin-alert success"} role="status">{error || notice}<button onClick={() => { setError(""); setNotice(""); }}>×</button></div>}
      {loading && <div className="nh-admin-inline-loading">Updating dashboard data…</div>}

      {section === "overview" && <div className="nh-admin-content">
        <div className="nh-admin-welcome"><div><span>PLATFORM SNAPSHOT</span><h2>Good to see you, {user.name || "Administrator"}</h2><p>Monitor NairobiHub accounts, advertising activity and revenue from one workspace.</p></div><div className="nh-admin-date">{new Date().toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div></div>
        <div className="nh-admin-metrics">
          {[["Subscription revenue", money(metrics.revenueKsh), "Confirmed successful subscription payments", "KSh"], ["Total users", metrics.users, "All registered accounts", "♙"], ["Model accounts", metrics.models, "Registered model users", "◎"], ["Regular users", metrics.regularUsers, "Standard user accounts", "♧"], ["Active listings", metrics.activeListings, "Approved, published and paid", "✓"], ["Inactive listings", metrics.inactiveListings, "Not currently visible publicly", "▣"], ["Agencies", metrics.agencies, "Registered agency accounts", "⌂"], ["Pending review", metrics.pendingListings, "Awaiting admin approval", "◷"]].map(([label, value, note, icon]) => <article className="nh-admin-metric" key={label}><div><span>{label}</span><i>{icon}</i></div><strong>{value ?? "—"}</strong><small>{note}</small></article>)}
        </div>
        <div className="nh-admin-analytics-grid">
          <section className="nh-admin-panel nh-admin-chart-panel">
            <div className="nh-admin-panel-head"><div><h3>Revenue collection · last 30 days</h3><p>Confirmed successful advert subscription payments</p></div><strong>{money(data.analytics?.totals?.collectedRevenueKsh ?? metrics.revenueKsh)}</strong></div>
            <DailyBars data={data.analytics?.daily || []} valueKey="revenueKsh" format={money} />
          </section>
          <section className="nh-admin-panel nh-admin-chart-panel">
            <div className="nh-admin-panel-head"><div><h3>Account growth · last 30 days</h3><p>New user registrations per day</p></div><strong>{data.analytics?.totals?.newUsers ?? "—"}</strong></div>
            <DailyBars data={data.analytics?.daily || []} valueKey="users" />
          </section>
          <section className="nh-admin-panel nh-admin-chart-panel nh-admin-status-panel">
            <div className="nh-admin-panel-head"><div><h3>Listing status breakdown</h3><p>All adverts currently in the database</p></div></div>
            {(data.analytics?.listingStatuses || []).map((item) => <div className="nh-admin-status-line" key={item.status}><span>{titleCase(item.status)}</span><b>{item.count}</b><i><span style={{ width: `${Math.min(100, metrics.listings ? item.count / metrics.listings * 100 : 0)}%` }} /></i></div>)}
            {!data.analytics?.listingStatuses?.length && <p className="nh-admin-empty">No listing status data available.</p>}
          </section>
        </div>
        <div className="nh-admin-overview-grid">
          <section className="nh-admin-panel"><div className="nh-admin-panel-head"><div><h3>Recently registered users</h3><p>Latest accounts on NairobiHub</p></div><button onClick={() => setSection("users")}>View all →</button></div>
            {data.overview?.recentUsers?.length ? data.overview.recentUsers.map((item) => <div className="nh-admin-list-row" key={item.id}><span className="nh-admin-mini-avatar">{(item.displayName || item.email || "U").slice(0,1).toUpperCase()}</span><div><b>{item.displayName || "Unnamed account"}</b><small>{item.email || "No email"} · {titleCase(item.role)}</small></div><time>{date(item.createdAt)}</time></div>) : <p className="nh-admin-empty">No recent user data available.</p>}
          </section>
          <section className="nh-admin-panel"><div className="nh-admin-panel-head"><div><h3>Latest adverts</h3><p>Recently submitted listings</p></div><button onClick={() => setSection("listings")}>Manage adverts →</button></div>
            {data.overview?.recentListings?.length ? data.overview.recentListings.map((item) => <div className="nh-admin-list-row" key={item.id}><span className="nh-admin-listing-thumb">{item.media?.[0]?.url ? <img src={item.media[0].url} alt="" /> : "▣"}</span><div><b>{item.name}</b><small>{item.county}, {item.area} · {titleCase(item.status)}</small></div><time>{date(item.createdAt)}</time></div>) : <p className="nh-admin-empty">No listing data available.</p>}
          </section>
        </div>
      </div>}

      {section === "users" && <div className="nh-admin-content"><div className="nh-admin-section-intro"><div><h2>Account directory</h2><p>Review registered accounts and manage platform roles. Super-admin access should only be granted to trusted operators.</p></div><span>{data.users.length} accounts loaded</span></div><SearchBox query={query} setQuery={setQuery} /><div className="nh-admin-table-wrap"><table><thead><tr><th>Account</th><th>Contact</th><th>Role</th><th>Status</th><th>Joined</th><th>Access</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><b>{item.displayName || "Unnamed account"}</b><small className="nh-admin-subtext">{item.id}</small></td><td>{item.email || "—"}<small className="nh-admin-subtext">{item.phone || ""}</small></td><td><select value={item.role} disabled={busy === `role-${item.id}` || item.id === user.id} onChange={(e) => changeRole(item, e.target.value)}><option value="USER">User</option><option value="MODEL">Model</option><option value="AGENCY_ADMIN">Agency admin</option><option value="SUPER_ADMIN">Super admin</option></select></td><td><span className={item.isActive ? "nh-admin-status good" : "nh-admin-status muted"}>{item.isActive ? "Active" : "Inactive"}</span></td><td>{date(item.createdAt)}</td><td><button className={item.isActive ? "nh-admin-account-toggle" : "nh-admin-account-toggle restore"} disabled={item.id === user.id || busy === `account-${item.id}`} onClick={() => act(`account-${item.id}`, () => apiRequest(`/v1/users/${item.id}/status`, { method: "PATCH", body: JSON.stringify({ isActive: !item.isActive }) }), item.isActive ? "Account suspended." : "Account reactivated.")}>{item.isActive ? "Suspend" : "Reactivate"}</button></td></tr>)}</tbody></table>{!filtered.length && <p className="nh-admin-empty">No accounts match this search.</p>}</div></div>}

      {section === "listings" && <div className="nh-admin-content"><div className="nh-admin-section-intro"><div><h2>Advert moderation</h2><p>Review submissions and control listing publication. Approval alone does not publish an advert without an active subscription.</p></div><span>{data.listings.length} adverts</span></div><SearchBox query={query} setQuery={setQuery} /><div className="nh-admin-table-wrap"><table><thead><tr><th>Advert</th><th>Owner</th><th>Type & location</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><b>{item.name}</b><small className="nh-admin-subtext">{item.slug}</small></td><td>{item.owner?.displayName || item.owner?.email || "—"}</td><td>{titleCase(item.listingType)}<small className="nh-admin-subtext">{item.county}, {item.area}</small></td><td><span className={`nh-admin-status ${item.status === "APPROVED" ? "good" : item.status === "REJECTED" || item.status === "SUSPENDED" ? "bad" : "pending"}`}>{titleCase(item.status)}</span></td><td><div className="nh-admin-row-actions"><button disabled={busy === `listing-${item.id}`} onClick={() => moderate(item, isListingActive(item) ? "SUSPENDED" : "APPROVED")}>{isListingActive(item) ? "Deactivate" : "Activate"}</button><button className="quiet" disabled={busy === `listing-${item.id}`} onClick={() => moderate(item, "REJECTED")}>Reject</button></div></td></tr>)}</tbody></table>{!filtered.length && <p className="nh-admin-empty">No adverts match this search.</p>}</div></div>}

      {section === "agencies" && <div className="nh-admin-content"><div className="nh-admin-section-intro"><div><h2>Agency directory</h2><p>View agency ownership, contact details and linked profile counts.</p></div><span>{data.agencies.length} agencies</span></div><SearchBox query={query} setQuery={setQuery} /><div className="nh-admin-table-wrap"><table><thead><tr><th>Agency</th><th>Owner</th><th>Contact</th><th>Location</th><th>Profiles</th><th>Created</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><b>{item.name}</b><small className="nh-admin-subtext">{item.slug}</small></td><td>{item.owner?.displayName || item.owner?.email || "—"}</td><td>{item.phone || "—"}<small className="nh-admin-subtext">{item.email || ""}</small></td><td>{[item.area, item.county].filter(Boolean).join(", ") || "—"}</td><td>{item._count?.listings ?? 0} adverts<br/><small className="nh-admin-subtext">{item._count?.memberships ?? 0} memberships</small></td><td>{date(item.createdAt)}</td></tr>)}</tbody></table>{!filtered.length && <p className="nh-admin-empty">No agencies match this search.</p>}</div></div>}

      {section === "subscriptions" && <div className="nh-admin-content">
        <div className="nh-admin-section-intro"><div><h2>Subscription plans</h2><p>Manage individual model plans and agency packages separately. Agency plans define the number of member adverts covered by the agency subscription.</p></div><span>{data.plans.length} plans</span></div>
        <div className="nh-admin-plan-filters" role="group" aria-label="Filter subscription plans">
          <button type="button" className={planFilter === "all" ? "active" : ""} onClick={() => setPlanFilter("all")}>All plans ({data.plans.length})</button>
          <button type="button" className={planFilter === "individual" ? "active" : ""} onClick={() => setPlanFilter("individual")}>Individual ({data.plans.filter((plan) => !plan.agencyOnly).length})</button>
          <button type="button" className={planFilter === "agency" ? "active" : ""} onClick={() => setPlanFilter("agency")}>Agency ({data.plans.filter((plan) => plan.agencyOnly).length})</button>
          <button type="button" className="nh-admin-agency-create" onClick={startAgencyPlan}>＋ Create agency plan</button>
        </div>
        <form className="nh-admin-plan-form" onSubmit={createPlan}>
          <h3>{planForm.id ? "Edit subscription plan" : planForm.agencyOnly ? "Create agency plan" : "Create subscription plan"}</h3>
          <div className="nh-admin-form-grid">
            <label>Plan name<input required value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} placeholder="e.g. Premium or Agency Starter" /></label>
            <label>Slug<input value={planForm.slug} onChange={(e) => setPlanForm({ ...planForm, slug: e.target.value })} placeholder="Generated from name" /></label>
            <label>Price (KES)<input required type="number" min="1" value={planForm.priceKsh} onChange={(e) => setPlanForm({ ...planForm, priceKsh: e.target.value })} /></label>
            <label>Duration (days)<input required type="number" min="1" value={planForm.durationDays} onChange={(e) => setPlanForm({ ...planForm, durationDays: e.target.value })} /></label>
            <label>Maximum active adverts<input required type="number" min="1" value={planForm.maxActiveAdverts} onChange={(e) => setPlanForm({ ...planForm, maxActiveAdverts: e.target.value })} /></label>
            <label>Gallery photo limit<input required type="number" min="0" value={planForm.maxGalleryImages} onChange={(e) => setPlanForm({ ...planForm, maxGalleryImages: e.target.value })} /></label>
            <label>Video limit<input required type="number" min="0" value={planForm.maxVideos} onChange={(e) => setPlanForm({ ...planForm, maxVideos: e.target.value })} /></label>
            <label>Placement priority<input type="number" min="0" value={planForm.priority} onChange={(e) => setPlanForm({ ...planForm, priority: e.target.value })} /></label>
            <label>Display order<input type="number" min="0" value={planForm.sortOrder} onChange={(e) => setPlanForm({ ...planForm, sortOrder: e.target.value })} /></label>
          </div>
          <label className="nh-admin-plan-wide">Description<textarea rows="2" value={planForm.description} onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })} /></label>
          <label className="nh-admin-plan-wide">Features (one per line)<textarea rows="3" value={planForm.features} onChange={(e) => setPlanForm({ ...planForm, features: e.target.value })} placeholder={"30-day subscription\nMedia limits\nFeatured placement"} /></label>
          <div className="nh-admin-plan-options">
            <label><input type="checkbox" checked={planForm.agencyOnly} onChange={(e) => setPlanForm({ ...planForm, agencyOnly: e.target.checked })} /> Agency-only plan (not available in individual checkout)</label>
            <label><input type="checkbox" checked={planForm.featuredPlacement} onChange={(e) => setPlanForm({ ...planForm, featuredPlacement: e.target.checked })} /> Featured placement</label>
            <label><input type="checkbox" checked={planForm.isActive} onChange={(e) => setPlanForm({ ...planForm, isActive: e.target.checked })} /> Available for purchase</label>
          </div>
          <div className="nh-admin-plan-form-actions">
            <button className="nh-admin-primary" type="submit" disabled={busy === "create-plan" || Boolean(planForm.id && busy === "edit-plan-" + planForm.id)}>{busy === "create-plan" || (planForm.id && busy === "edit-plan-" + planForm.id) ? "Saving…" : planForm.id ? "Save changes" : "Create plan"}</button>
            {planForm.id && <button type="button" className="nh-admin-plan-cancel" onClick={() => setPlanForm(emptyPlanForm)}>Cancel edit</button>}
          </div>
        </form>
        <div className="nh-admin-plan-grid">{data.plans.filter((plan) => planFilter === "all" || (planFilter === "agency" ? plan.agencyOnly : !plan.agencyOnly)).map((plan) => <article className="nh-admin-plan-card" key={plan.id}>
          <div className="nh-admin-plan-head"><span className={plan.isActive ? "nh-admin-status good" : "nh-admin-status muted"}>{plan.isActive ? "Active" : "Disabled"} · {plan.agencyOnly ? "Agency" : "Individual"}</span><div className="nh-admin-plan-card-actions"><button type="button" onClick={() => editPlan(plan)}>Edit</button><button type="button" onClick={() => togglePlan(plan)} disabled={busy === "plan-" + plan.id}>{plan.isActive ? "Disable" : "Enable"}</button></div></div>
          <h3>{plan.name}</h3><strong>{money(plan.priceKsh)}</strong><p>{plan.durationDays} days · {plan.maxActiveAdverts} active advert(s)</p><small>{plan.maxGalleryImages} gallery images · {plan.maxVideos} videos{plan.featuredPlacement ? " · Featured placement" : ""}</small>
        </article>)}</div>
      </div>}

      {section === "payments" && <div className="nh-admin-content">
        <div className="nh-admin-section-intro"><div><h2>Payment transactions</h2><p>Review advert subscription payments, M-Pesa references and payment outcomes.</p></div><span>{data.payments.length} transactions loaded</span></div>
        <div className="nh-admin-table-wrap"><table><thead><tr><th>Payment</th><th>Advert / plan</th><th>Customer</th><th>Amount</th><th>Status</th><th>M-Pesa receipt</th><th>Created / paid</th></tr></thead>
          <tbody>{filtered.map((payment) => <tr key={payment.id}>
            <td><b>{payment.provider || "Payment"}</b><small className="nh-admin-subtext">{payment.id}</small>{payment.checkoutRequestId && <small className="nh-admin-subtext">Checkout: {payment.checkoutRequestId}</small>}</td>
            <td><b>{payment.subscription?.listing?.name || "Advert subscription"}</b><small className="nh-admin-subtext">{payment.subscription?.plan?.name || "Plan unavailable"}</small></td>
            <td>{payment.subscription?.listing?.owner?.displayName || payment.subscription?.listing?.owner?.email || "—"}<small className="nh-admin-subtext">{payment.phoneNumber || ""}</small></td>
            <td><b>{money(payment.amountKsh)}</b></td>
            <td><span className={`nh-admin-status ${payment.status === "SUCCESS" ? "good" : payment.status === "PENDING" ? "pending" : "bad"}`}>{titleCase(payment.status)}</span>{payment.resultDescription && <small className="nh-admin-subtext">{payment.resultDescription}</small>}</td>
            <td>{payment.mpesaReceiptNumber || "—"}</td>
            <td>{date(payment.createdAt)}<small className="nh-admin-subtext">Paid: {date(payment.paidAt)}</small></td>
          </tr>)}</tbody></table>
          {!filtered.length && <p className="nh-admin-empty">No payment transactions are available yet.</p>}
        </div>
      </div>}

      {section === "mpesa" && <div className="nh-admin-content">
        <div className="nh-admin-section-intro"><div><h2>Daraja API configuration</h2><p>Configure the Safaricom Daraja credentials used for individual and agency subscription STK Push payments. Secret values are encrypted by the backend and are never returned to this page.</p></div>
          <span>{mpesaStatus?.configured ? "Configuration saved" : "Not fully configured"}</span></div>
        <section className="nh-admin-panel" style={{ marginBottom: 16 }}>
          <div className="nh-admin-panel-head"><div><h3>Connection status</h3><p>Current saved configuration metadata</p></div><span className={mpesaStatus?.configured ? "nh-admin-status good" : "nh-admin-status pending"}>{mpesaStatus?.configured ? "Ready" : "Action required"}</span></div>
          <div className="nh-admin-metrics" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))" }}>
            <article className="nh-admin-metric"><div>Environment</div><strong style={{ fontSize: 17 }}>{titleCase(mpesaStatus?.environment || "sandbox")}</strong></article>
            <article className="nh-admin-metric"><div>Shortcode</div><strong style={{ fontSize: 17 }}>{mpesaStatus?.shortcode || "Not set"}</strong></article>
            <article className="nh-admin-metric"><div>Consumer key</div><strong style={{ fontSize: 17 }}>{mpesaStatus?.secrets?.consumerKey ? "Saved" : "Missing"}</strong></article>
            <article className="nh-admin-metric"><div>Consumer secret</div><strong style={{ fontSize: 17 }}>{mpesaStatus?.secrets?.consumerSecret ? "Saved" : "Missing"}</strong></article>
            <article className="nh-admin-metric"><div>Passkey</div><strong style={{ fontSize: 17 }}>{mpesaStatus?.secrets?.passkey ? "Saved" : "Missing"}</strong></article>
            <article className="nh-admin-metric"><div>Callback token</div><strong style={{ fontSize: 17 }}>{mpesaStatus?.secrets?.callbackToken ? "Saved" : "Missing"}</strong></article>
          </div>
        </section>
        <form className="nh-admin-plan-form" onSubmit={saveMpesaSettings}>
          <h3>Update M-Pesa settings</h3>
          <p style={{ margin: "0 0 15px", color: "#777783", fontSize: 11, lineHeight: 1.6 }}>Leave a secret field blank to keep its currently saved value. Enter a new value only when rotating that credential.</p>
          <div className="nh-admin-form-grid">
            <label>Environment<select value={mpesaForm.environment} onChange={(e) => setMpesaForm({ ...mpesaForm, environment: e.target.value })}><option value="sandbox">Sandbox / Test</option><option value="production">Production / Live</option></select></label>
            <label>Business shortcode<input value={mpesaForm.shortcode} onChange={(e) => setMpesaForm({ ...mpesaForm, shortcode: e.target.value })} placeholder="Paybill or till shortcode" required /></label>
            <label>Consumer key<input type="password" autoComplete="new-password" value={mpesaForm.consumerKey} onChange={(e) => setMpesaForm({ ...mpesaForm, consumerKey: e.target.value })} placeholder={mpesaStatus?.secrets?.consumerKey ? "Saved — enter only to replace" : "Daraja consumer key"} required={!mpesaStatus?.secrets?.consumerKey} /></label>
            <label>Consumer secret<input type="password" autoComplete="new-password" value={mpesaForm.consumerSecret} onChange={(e) => setMpesaForm({ ...mpesaForm, consumerSecret: e.target.value })} placeholder={mpesaStatus?.secrets?.consumerSecret ? "Saved — enter only to replace" : "Daraja consumer secret"} required={!mpesaStatus?.secrets?.consumerSecret} /></label>
            <label>Passkey<input type="password" autoComplete="new-password" value={mpesaForm.passkey} onChange={(e) => setMpesaForm({ ...mpesaForm, passkey: e.target.value })} placeholder={mpesaStatus?.secrets?.passkey ? "Saved — enter only to replace" : "Lipa na M-Pesa passkey"} required={!mpesaStatus?.secrets?.passkey} /></label>
            <label>Callback security token<input type="password" autoComplete="new-password" value={mpesaForm.callbackToken} onChange={(e) => setMpesaForm({ ...mpesaForm, callbackToken: e.target.value })} placeholder={mpesaStatus?.secrets?.callbackToken ? "Saved — enter only to replace" : "Create a strong callback token"} required={!mpesaStatus?.secrets?.callbackToken} /></label>
          </div>
          <label className="nh-admin-plan-wide">Callback URL<input value={mpesaForm.callbackUrl} onChange={(e) => setMpesaForm({ ...mpesaForm, callbackUrl: e.target.value })} placeholder="https://your-backend-domain/api/v1/subscriptions/mpesa/callback/your-token" required /></label>
          <div className="nh-admin-plan-form-actions"><button className="nh-admin-primary" type="submit" disabled={busy === "mpesa-settings"}>{busy === "mpesa-settings" ? "Saving securely…" : "Save M-Pesa settings"}</button></div>
        </form>
      </div>}

      {section === "reports" && <Placeholder title="Reports & safety queue" description="A reports workflow is not yet backed by a reports table or API in the current backend. This section is intentionally empty rather than showing sample or fabricated reports." />}
      {section === "activity" && <Placeholder title="Audit activity" description="An immutable admin audit log is not yet implemented in the database. Administrative actions currently use the existing protected API endpoints; this section will populate after audit events are added." />}
      <footer className="nh-admin-footer">NairobiHub Control Centre <span>·</span> Privileged access is monitored</footer>
    </section>
  </main>;
}


function DailyBars({ data, valueKey, format = (value) => String(value) }) {
  const max = Math.max(1, ...data.map((item) => Number(item[valueKey] || 0)));
  const visible = data.filter((_, index) => index % 3 === 0 || index === data.length - 1);
  return <div className="nh-admin-bars" role="img" aria-label={`${valueKey} over the last 30 days`}>
    {visible.map((item) => <div className="nh-admin-bar-column" key={item.date} title={`${item.date}: ${format(item[valueKey] || 0)}`}>
      <span>{Number(item[valueKey] || 0) ? format(item[valueKey]) : ""}</span>
      <i><b style={{ height: `${Math.max(3, Number(item[valueKey] || 0) / max * 100)}%` }} /></i>
      <small>{new Date(item.date + "T00:00:00Z").toLocaleDateString("en-KE", { day: "numeric", month: "short", timeZone: "UTC" })}</small>
    </div>)}
  </div>;
}

function SearchBox({ query, setQuery }) {
  return <div className="nh-admin-search"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search records…" /><kbd>FILTER</kbd></div>;
}

function Placeholder({ title, description }) {
  return <div className="nh-admin-content"><section className="nh-admin-placeholder"><span>COMING NEXT</span><h2>{title}</h2><p>{description}</p></section></div>;
}
