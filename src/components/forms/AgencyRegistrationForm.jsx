"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { agencySchema } from "@/lib/validation/application-schemas";
import { AGENCY_BANNER_TEMPLATES, AgencyBannerPreview, createAgencyBannerDataUrl } from "@/components/agency/AgencyBannerTemplates";

export default function AgencyRegistrationForm({ embedded = false }) {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", phone: "", email: "", area: "", areaId: "" });
  const [areas, setAreas] = useState([]);
  const [bannerTemplate, setBannerTemplate] = useState("noir-gold");
  const [services, setServices] = useState("Appointments • Companionship • Reservations");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me").then(({ user: current }) => {
      if (active) setUser(current);
    }).catch(() => { if (active) setUser(null); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (form.area.trim().length < 2 || form.areaId) { setAreas([]); return; }
    let active = true;
    const timer = setTimeout(() => {
      apiRequest("/locations/areas/search?q=" + encodeURIComponent(form.area))
        .then(result => { if (active) setAreas(result.areas || []); })
        .catch(() => { if (active) setAreas([]); });
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [form.area, form.areaId]);

  async function submit(event) {
    event.preventDefault();
    const validation = agencySchema.safeParse({
      name: form.name,
      description: form.description,
      phone: form.phone,
      email: form.email,
      areaId: form.areaId,
      bannerImageUrl: createAgencyBannerDataUrl({ templateId: bannerTemplate, name: form.name, location: form.area, services, phone: form.phone }),
    });
    if (!validation.success) {
      setError(validation.error.issues[0]?.message || "Check the agency details and try again.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const agency = validation.data;
      await apiRequest("/agencies", {
        method: "POST",
        body: JSON.stringify({
          name: agency.name,
          description: agency.description,
          phone: agency.phone,
          email: agency.email || undefined,
          areaId: agency.areaId,
          bannerImageUrl: agency.bannerImageUrl,
        }),
      });
      window.location.assign("/agency/dashboard");
    } catch (err) {
      setError(err.message || "Could not create the agency. Please try again.");
      setBusy(false);
    }
  }

  async function handleBannerChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("The agency banner must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }
    setError("");
    setUploadingBanner(true);
    const localPreview = URL.createObjectURL(file);
    setBannerPreview(localPreview);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const blob = await upload(`agency-banners/${Date.now()}-${safeName}`, file, {
        access: "public",
        handleUploadUrl: "/api/agency-banner-upload",
        contentType: file.type,
      });
      setBannerImageUrl(blob.url);
      setBannerPreview(blob.url);
      URL.revokeObjectURL(localPreview);
    } catch (err) {
      setBannerImageUrl("");
      setBannerPreview("");
      URL.revokeObjectURL(localPreview);
      setError(err.message || "Banner upload failed. Please try again.");
    } finally {
      setUploadingBanner(false);
    }
  }

  if (loading) return embedded ? <div className="empty-state">Checking your account...</div> : <main className="page-content"><div className="empty-state">Checking your account...</div></main>;
  if (!user) return embedded ? <section className="auth-card wide"><h1>Create an agency</h1><p>Sign in to your NairobiHub account before registering an agency.</p><Link className="button primary" href="/signin">Sign in</Link></section> : <main className="page-content"><section className="auth-card wide"><h1>Create an agency</h1><p>Sign in to your NairobiHub account before registering an agency.</p><Link className="button primary" href="/signin">Sign in</Link></section></main>;
  if (user.role !== "USER") return embedded ? <section className="auth-card wide"><h1>Agency registration unavailable</h1><p>This account already has an advertiser or administrator role.</p><Link className="button primary" href={user.role === "AGENCY_ADMIN" ? "/agency/dashboard" : "/model/dashboard"}>Open dashboard</Link></section> : <main className="page-content"><section className="auth-card wide"><h1>Agency registration unavailable</h1><p>This account already has an advertiser or administrator role.</p><Link className="button primary" href={user.role === "AGENCY_ADMIN" ? "/agency/dashboard" : "/model/dashboard"}>Open dashboard</Link></section></main>;

  const agencyForm = <section className="auth-card wide model-apply-card">
      <div className="eyebrow">NAIROBIHUB ADVERTISER PROGRAM</div>
      <h1>Register your agency</h1>
      <p className="lead">Create your agency account using its business and contact details. You can add and manage escort profiles separately from your agency dashboard after registration.</p>
      <form className="model-profile-form" onSubmit={submit}>
        <div className="model-form-section">
          <h2>Agency details</h2>
          <div className="model-form-grid">
            <label className="model-form-field"><span>Agency name <b>*</b></span><input required minLength={2} maxLength={120} value={form.name} onChange={e => setForm(v => ({ ...v, name: e.target.value }))} placeholder="Registered or trading name" /></label>
            <label className="model-form-field"><span>Contact phone <b>*</b></span><input required type="tel" value={form.phone} onChange={e => setForm(v => ({ ...v, phone: e.target.value }))} placeholder="+254..." /></label>
            <label className="model-form-field"><span>Agency email</span><input type="email" value={form.email} onChange={e => setForm(v => ({ ...v, email: e.target.value }))} placeholder="agency@example.com" /></label>
            <label className="model-form-field"><span>Agency description</span><textarea rows={4} maxLength={500} value={form.description} onChange={e => setForm(v => ({ ...v, description: e.target.value }))} placeholder="Briefly describe the agency and how it operates" /></label>
          </div>
        </div>
        <div className="model-form-section">
          <h2>Choose your agency banner</h2>
          <p className="model-services-hint">Choose a ready-made design. Your agency name, location, services and phone number are placed into the banner automatically.</p>
          <div className="agency-banner-template-grid">
            {AGENCY_BANNER_TEMPLATES.map(template => <button type="button" key={template.id} className={`agency-banner-template ${bannerTemplate === template.id ? "selected" : ""}`} onClick={() => setBannerTemplate(template.id)} aria-pressed={bannerTemplate === template.id}>
              <AgencyBannerPreview templateId={template.id} name={form.name} location={form.area} services={services} phone={form.phone} />
              <strong>{template.name}</strong><span>{template.description}</span>
            </button>)}
          </div>
          <label className="model-form-field"><span>Services shown on banner</span><input value={services} maxLength={100} onChange={e => setServices(e.target.value)} placeholder="e.g. Appointments • Companionship • Reservations" /></label>
          <div className="agency-banner-selected-preview">
            <span className="eyebrow">LIVE BANNER PREVIEW</span>
            <AgencyBannerPreview templateId={bannerTemplate} name={form.name} location={form.area} services={services} phone={form.phone} />
          </div>
        </div>
        <div className="model-form-section">
          <h2>Agency location</h2>
          <label className="model-form-field"><span>Area / estate / town <b>*</b></span>
            <div className="nh-area-search">
              <input required autoComplete="off" value={form.area} onChange={e => setForm(v => ({ ...v, area: e.target.value, areaId: "" }))} placeholder="Search an area, estate or town" />
              {areas.length > 0 && <div className="nh-area-results" role="listbox">{areas.map(area => <button type="button" key={area.id} onClick={() => { setForm(v => ({ ...v, area: area.name + ", " + area.county.name + " County", areaId: area.id })); setAreas([]); }}><strong>{area.name}</strong><span>{area.county.name} County</span></button>)}</div>}
            </div>
          </label>
          <p className="model-services-hint">The county is assigned automatically from the selected area.</p>
        </div>
        {error && <p className="model-form-error" role="alert">{error}</p>}
        <div className="model-form-actions"><button className="button primary" type="submit" disabled={busy}>{busy ? "Creating agency..." : "Create agency account"}</button></div>
      </form>
    </section>;
  return embedded ? agencyForm : <main className="page-content">{agencyForm}</main>;
}
