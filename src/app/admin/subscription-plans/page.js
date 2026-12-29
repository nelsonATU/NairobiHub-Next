"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

const empty = {
  id: "", name: "", slug: "", description: "", priceKsh: "0", durationDays: "30",
  maxActiveAdverts: "1", maxGalleryImages: "10", maxVideos: "5",
  featuredPlacement: false, agencyOnly: false, priority: "0", features: "", isActive: true, sortOrder: "0",
};

export default function SubscriptionPlansAdminPage() {
  const router = useRouter();
  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [planFilter, setPlanFilter] = useState("all");

  async function load() {
    const result = await apiRequest("/subscriptions/admin/plans");
    setPlans(Array.isArray(result) ? result : []);
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await apiRequest("/auth/me");
        if (session.user?.role !== "SUPER_ADMIN") { router.replace("/"); return; }
        const result = await apiRequest("/subscriptions/admin/plans");
        if (active) setPlans(Array.isArray(result) ? result : []);
      } catch (error) {
        if (active) { setMessage(error.message || "Unable to load subscription plans."); if (/auth|session/i.test(error.message || "")) router.replace("/signin"); }
      } finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [router]);

  const update = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const visiblePlans = plans.filter(plan => planFilter === "all" || (planFilter === "agency" ? plan.agencyOnly : !plan.agencyOnly));
  function createAgencyPlan() {
    setForm({ ...empty, agencyOnly: true, name: "Agency Starter", slug: "agency-starter", maxActiveAdverts: "5", maxGalleryImages: "10", maxVideos: "3", features: "Agency-managed adverts\\nAgency pays for member listings\\n30-day subscription" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function edit(plan) {
    setForm({
      id: plan.id, name: plan.name, slug: plan.slug, description: plan.description || "",
      priceKsh: String(plan.priceKsh), durationDays: String(plan.durationDays),
      maxActiveAdverts: String(plan.maxActiveAdverts), maxGalleryImages: String(plan.maxGalleryImages),
      maxVideos: String(plan.maxVideos), featuredPlacement: plan.featuredPlacement, agencyOnly: Boolean(plan.agencyOnly),
      priority: String(plan.priority), features: (plan.features || []).join("\n"),
      isActive: plan.isActive, sortOrder: String(plan.sortOrder),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true); setMessage("");
    const payload = {
      name: form.name, slug: form.slug || form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      description: form.description, priceKsh: Number(form.priceKsh), durationDays: Number(form.durationDays),
      maxActiveAdverts: Number(form.maxActiveAdverts), maxGalleryImages: Number(form.maxGalleryImages),
      maxVideos: Number(form.maxVideos), featuredPlacement: form.featuredPlacement, agencyOnly: form.agencyOnly,
      priority: Number(form.priority), features: form.features.split("\n").map(item => item.trim()).filter(Boolean),
      isActive: form.isActive, sortOrder: Number(form.sortOrder),
    };
    try {
      await apiRequest(form.id ? "/subscriptions/admin/plans/" + form.id : "/subscriptions/admin/plans", {
        method: form.id ? "PATCH" : "POST", body: JSON.stringify(payload),
      });
      setForm(empty); await load(); setMessage("Subscription plan saved.");
    } catch (error) { setMessage(error.message || "Could not save this plan."); }
    finally { setSaving(false); }
  }

  if (loading) return <main className="page-content"><div className="empty-state">Loading plans...</div></main>;
  return <main className="page-content admin-plan-page">\n    <p><a href="/admin/users">User management</a></p>
    <div className="eyebrow">ADMINISTRATION</div>
    <h1>Subscription plans</h1>
    <p className="lead">Configure pricing, duration, advert limits and placement benefits. Mark a plan as agency-only to keep it separate from individual model checkout. Changes apply to future purchases; existing subscriptions retain their original expiry date.</p>
    {message && <p className="model-form-error" role="status">{message}</p>}
    <form className="admin-plan-form" onSubmit={submit}>
      <h2>{form.id ? "Edit plan" : "Create a plan"}</h2>
      <div className="admin-plan-grid">
        <label>Plan name<input required value={form.name} onChange={e => update("name",e.target.value)} /></label>
        <label>Slug<input value={form.slug} onChange={e => update("slug",e.target.value)} placeholder="Generated from name" /></label>
        <label>Price (Ksh)<input required type="number" min="1" step="1" value={form.priceKsh} onChange={e => update("priceKsh",e.target.value)} /></label>
        <label>Duration (days)<input required type="number" min="1" step="1" value={form.durationDays} onChange={e => update("durationDays",e.target.value)} /></label>
        <label>Maximum active adverts<input required type="number" min="1" value={form.maxActiveAdverts} onChange={e => update("maxActiveAdverts",e.target.value)} /></label>
        <label>Gallery photo limit<input required type="number" min="0" value={form.maxGalleryImages} onChange={e => update("maxGalleryImages",e.target.value)} /></label>
        <label>Video limit<input required type="number" min="0" value={form.maxVideos} onChange={e => update("maxVideos",e.target.value)} /></label>
        <label>Placement priority<input type="number" min="0" value={form.priority} onChange={e => update("priority",e.target.value)} /></label><small className="admin-plan-tier-help">Explore tier is automatic: priority 2 or higher = VIP, priority 1 = Premium, priority 0 = Regular.</small>
        <label>Display order<input type="number" min="0" value={form.sortOrder} onChange={e => update("sortOrder",e.target.value)} /></label>
      </div>
      <label>Description<textarea rows="2" value={form.description} onChange={e => update("description",e.target.value)} /></label>
      <label>Plan features (one per line)<textarea rows="4" value={form.features} onChange={e => update("features",e.target.value)} placeholder={"30-day listing\nStandard visibility\nUp to 5 videos"} /></label>
      <div className="admin-plan-toggles">
        <label><input type="checkbox" checked={form.featuredPlacement} onChange={e => update("featuredPlacement",e.target.checked)} /> Featured placement</label>\n        <label><input type="checkbox" checked={form.agencyOnly} onChange={e => update("agencyOnly",e.target.checked)} /> Agency-only plan (hidden from individual model checkout)</label>
        <label><input type="checkbox" checked={form.isActive} onChange={e => update("isActive",e.target.checked)} /> Available for purchase</label>
      </div>
      <div className="model-form-actions"><button className="button primary" disabled={saving}>{saving ? "Saving..." : form.id ? "Save changes" : "Create plan"}</button>{form.id && <button type="button" className="button" onClick={() => setForm(empty)}>Cancel edit</button>}</div>
    </form>
    <section className="admin-plan-list"><h2>Manage subscription plans ({visiblePlans.length})</h2>
      <div className="model-form-actions" style={{ justifyContent: "flex-start", marginBottom: 16 }}><button type="button" className={"button " + (planFilter === "all" ? "primary" : "")} onClick={() => setPlanFilter("all")}>All plans ({plans.length})</button><button type="button" className={"button " + (planFilter === "individual" ? "primary" : "")} onClick={() => setPlanFilter("individual")}>Individual ({plans.filter(plan => !plan.agencyOnly).length})</button><button type="button" className={"button " + (planFilter === "agency" ? "primary" : "")} onClick={() => setPlanFilter("agency")}>Agency ({plans.filter(plan => plan.agencyOnly).length})</button><button type="button" className="button primary" onClick={createAgencyPlan}>Create agency plan</button></div>
      {visiblePlans.length === 0 ? <p>No {planFilter === "all" ? "" : planFilter + " "}plans configured yet. Use the form above to create one.</p> : visiblePlans.map(plan => <article key={plan.id}>
        <div><h3>{plan.name} <span>{plan.isActive ? "Active" : "Disabled"}{plan.agencyOnly ? " · Agency" : " · Individual"}</span></h3><p>Ksh {Number(plan.priceKsh).toLocaleString()} · {plan.durationDays} days · {plan.maxActiveAdverts} adverts · {plan.maxGalleryImages} photos · {plan.maxVideos} videos</p><small>{plan.description}</small></div>
        <button type="button" className="button" onClick={() => edit(plan)}>Edit</button>
      </article>)}
    </section>
  </main>;
}
