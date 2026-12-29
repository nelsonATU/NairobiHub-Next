"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { agencySchema } from "@/lib/validation/application-schemas";
import { upload } from "@vercel/blob/client";
import { AGENCY_BANNER_TEMPLATES, AgencyBannerPreview, createAgencyBannerFile } from "@/components/agency/AgencyBannerTemplates";

export default function AgencyRegistrationForm({ embedded = false }) {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", phone: "", email: "", area: "", areaId: "" });
  const [workingDays, setWorkingDays] = useState([]);
  const [faqItems, setFaqItems] = useState([{ question: "", answer: "" }]);
  const [escorts, setEscorts] = useState([{ name: "", phone: "", image: null }]);
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [createdAgency, setCreatedAgency] = useState(false);
  const [areas, setAreas] = useState([]);
  const [serviceCatalog, setServiceCatalog] = useState([]);
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");
  const [bannerTemplate, setBannerTemplate] = useState("noir-gold");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const selectedServices = useMemo(
    () => serviceCatalog.filter(service => selectedServiceIds.includes(service.id)),
    [serviceCatalog, selectedServiceIds],
  );
  const bannerServices = selectedServices.map(service => service.name).join(" • ");

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me").then(({ user: current }) => {
      if (active) setUser(current);
    }).catch(() => { if (active) setUser(null); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setServicesLoading(true);
    apiRequest("/services")
      .then(result => {
        if (!active) return;
        const items = Array.isArray(result?.services) ? result.services : [];
        setServiceCatalog(items.filter(service => service?.id && service?.name));
        setServicesError(items.length ? "" : "No active services are available at the moment.");
      })
      .catch(() => {
        if (active) {
          setServiceCatalog([]);
          setServicesError("We couldn't load services from the database. Please try again.");
        }
      })
      .finally(() => { if (active) setServicesLoading(false); });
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

  function toggleService(serviceId) {
    setSelectedServiceIds(current => current.includes(serviceId)
      ? current.filter(id => id !== serviceId)
      : [...current, serviceId]);
  }

  function updateEscort(index, key, value) {
    setEscorts(current => current.map((escort, i) => i === index ? { ...escort, [key]: value } : escort));
  }

  async function prepareEscortImage(file, index) {
    if (!file) throw new Error(`Choose a profile image for escort ${index + 1}.`);
    if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) {
      throw new Error("Each agency escort image must be an image file no larger than 2 MB.");
    }
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const webp = await new Promise((resolve, reject) => canvas.toBlob(blob =>
      blob ? resolve(new File([blob], "profile.webp", { type: "image/webp" })) : reject(new Error("Could not process an escort image.")),
    "image/webp", 0.86));
    const result = await upload(`model-profiles/${user.id}/image/${Date.now()}-${index}-agency-escort.webp`, webp, {
      access: "public", handleUploadUrl: "/api/blob/upload", contentType: "image/webp",
      clientPayload: JSON.stringify({ kind: "image" }),
    });
    return result.url;
  }

  async function submit(event) {
    event.preventDefault();
    const bannerValues = {
      templateId: bannerTemplate,
      name: form.name,
      location: form.area,
      services: bannerServices,
      phone: form.phone,
    };
    const initialValidation = agencySchema.safeParse({
      name: form.name,
      description: form.description,
      phone: form.phone,
      email: form.email,
      areaId: form.areaId,
      bannerImageUrl: "https://placeholder.invalid/agency-banner.svg",
    });
    if (!initialValidation.success) {
      setError(initialValidation.error.issues[0]?.message || "Check the agency details and try again.");
      return;
    }
    if (servicesLoading) {
      setError("Please wait while the service list loads.");
      return;
    }
    const completedFaqs = faqItems.map(item => ({ question: item.question.trim(), answer: item.answer.trim() })).filter(item => item.question || item.answer);
    if (completedFaqs.some(item => !item.question || !item.answer)) {
      setError("Complete both the question and answer for each FAQ, or remove the empty FAQ row.");
      return;
    }
    const suppliedEscorts = escorts.filter(item => item.name.trim() || item.phone.trim() || item.image);
    if (suppliedEscorts.some(item => !item.name.trim() || !item.phone.trim() || !item.image)) {
      setError("Each agency escort needs a name, phone number and profile image.");
      return;
    }
    if (suppliedEscorts.length > 20) {
      setError("You can add up to 20 agency escorts during registration.");
      return;
    }
    if (suppliedEscorts.length && !adultConfirmed) {
      setError("Confirm that every escort profile you submit is for an adult aged 18 or over.");
      return;
    }
    if (servicesError) {
      setError("Services could not be loaded from the database. Reload the page before creating the agency.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const bannerFile = createAgencyBannerFile(bannerValues);
      const banner = await upload(`agency-banners/${Date.now()}-agency-banner.svg`, bannerFile, {
        access: "public",
        handleUploadUrl: "/api/agency-banner-upload",
        contentType: "image/svg+xml",
      });
      const validation = agencySchema.safeParse({
        name: form.name,
        description: form.description,
        phone: form.phone,
        email: form.email,
        areaId: form.areaId,
        bannerImageUrl: banner.url,
      });
      if (!validation.success) throw new Error(validation.error.issues[0]?.message || "The generated banner could not be saved.");

      const agency = validation.data;
      const preparedEscorts = [];
      for (let index = 0; index < suppliedEscorts.length; index += 1) {
        const escort = suppliedEscorts[index];
        preparedEscorts.push({
          name: escort.name.trim(),
          phone: escort.phone.trim(),
          profileImageUrl: await prepareEscortImage(escort.image, index),
        });
      }
      await apiRequest("/agencies", {
        method: "POST",
        body: JSON.stringify({
          name: agency.name,
          description: agency.description,
          phone: agency.phone,
          email: agency.email || undefined,
          areaId: agency.areaId,
          bannerImageUrl: agency.bannerImageUrl,
          services: selectedServices.map(service => service.name),
          workingDays,
          faqs: completedFaqs,
        }),
      });
      setCreatedAgency(true);
      for (const escort of preparedEscorts) {
        await apiRequest("/agencies/mine/listings", {
          method: "POST",
          body: JSON.stringify({
            name: escort.name,
            phone: escort.phone,
            age: 18,
            areaId: agency.areaId,
            profileImageUrl: escort.profileImageUrl,
          }),
        });
      }
      window.location.assign("/agency/dashboard");
    } catch (err) {
      setError(err.message || "Could not create the agency. Please try again.");
      setBusy(false);
    }
  }

  if (createdAgency) {
    const createdNotice = <section className="auth-card wide"><h1>Agency created</h1><p>Your agency has been registered. Any escort profiles not completed during setup can be added from the agency dashboard.</p>{error && <p className="model-form-error" role="alert">{error}</p>}<Link className="button primary" href="/agency/dashboard">Open agency dashboard</Link></section>;
    return embedded ? createdNotice : <main className="page-content">{createdNotice}</main>;
  }
  if (loading) return embedded ? <div className="empty-state">Checking your account...</div> : <main className="page-content"><div className="empty-state">Checking your account...</div></main>;
  if (!user) return embedded ? <section className="auth-card wide"><h1>Create an agency</h1><p>Sign in to your NairobiHub account before registering an agency.</p><Link className="button primary" href="/signin">Sign in</Link></section> : <main className="page-content"><section className="auth-card wide"><h1>Create an agency</h1><p>Sign in to your NairobiHub account before registering an agency.</p><Link className="button primary" href="/signin">Sign in</Link></section></main>;
  if (user.role !== "USER") return embedded ? <section className="auth-card wide"><h1>Agency registration unavailable</h1><p>This account already has an advertiser or administrator role.</p><Link className="button primary" href={user.role === "AGENCY_ADMIN" ? "/agency/dashboard" : "/model/dashboard"}>Open dashboard</Link></section> : <main className="page-content"><section className="auth-card wide"><h1>Agency registration unavailable</h1><p>This account already has an advertiser or administrator role.</p><Link className="button primary" href={user.role === "AGENCY_ADMIN" ? "/agency/dashboard" : "/model/dashboard"}>Open dashboard</Link></section></main>;

  const agencyForm = <section className="auth-card wide model-apply-card">
      <div className="eyebrow">NAIROBIHUB ADVERTISER PROGRAM</div>
      <h1>Register your agency</h1>
      <p className="lead">Set up your agency information, services, working days, FAQs and initial escort profiles. Community comments and reviews are submitted by visitors after publication; videos can be added to each escort profile from the dashboard.</p>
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
          <h2>Choose services</h2>
          <p className="model-services-hint">Select the services your agency offers. Only service names are shown; your selections appear on the banner.</p>
          {servicesLoading ? <p className="model-services-hint" role="status">Loading services from the database...</p> : servicesError ? <p className="model-form-error" role="alert">{servicesError}</p> : (
            <div className="agency-service-checkbox-grid">
              {serviceCatalog.map(service => <label className="agency-service-checkbox" key={service.id}>
                <input type="checkbox" checked={selectedServiceIds.includes(service.id)} onChange={() => toggleService(service.id)} />
                <span>{service.name}</span>
              </label>)}
            </div>
          )}
          {selectedServices.length > 0 && <p className="model-services-hint">{selectedServices.length} service{selectedServices.length === 1 ? "" : "s"} selected.</p>}
        </div>
        <div className="model-form-section">
          <h2>Working days</h2>
          <p className="model-services-hint">Select the days your agency generally operates.</p>
          <div className="model-choice-grid agency-working-days">{["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => <label className="model-choice" key={day}><input type="checkbox" checked={workingDays.includes(day)} onChange={event => setWorkingDays(current => event.target.checked ? [...current, day] : current.filter(value => value !== day))} />{day}</label>)}</div>
        </div>
        <div className="model-form-section">
          <h2>Agency FAQs</h2>
          <p className="model-services-hint">Add questions visitors commonly ask. These will be displayed expanded by default on the public agency page.</p>
          <div className="nh-agency-setup-faqs">{faqItems.map((item, index) => <div className="nh-agency-setup-faq" key={index}>
            <label className="model-form-field"><span>Question {index + 1}</span><input maxLength={160} value={item.question} onChange={event => setFaqItems(current => current.map((faq, i) => i === index ? { ...faq, question: event.target.value } : faq))} placeholder="Enter a frequently asked question" /></label>
            <label className="model-form-field"><span>Answer</span><textarea rows={3} maxLength={600} value={item.answer} onChange={event => setFaqItems(current => current.map((faq, i) => i === index ? { ...faq, answer: event.target.value } : faq))} placeholder="Provide a clear answer" /></label>
            <button type="button" className="nh-agency-remove-row" onClick={() => setFaqItems(current => current.filter((_, i) => i !== index))}>Remove FAQ</button>
          </div>)}</div>
          <button type="button" className="nh-agency-add-row" onClick={() => setFaqItems(current => [...current, { question: "", answer: "" }])} disabled={faqItems.length >= 10}>+ Add FAQ</button>
        </div>
        <div className="model-form-section">
          <h2>Agency escorts</h2>
          <p className="model-services-hint">Add initial escort cards with only a display name, mobile number and profile image. Each profile is submitted for approval. You can add more escorts and upload videos later from the agency dashboard.</p>
          <div className="nh-agency-setup-escorts">{escorts.map((escort, index) => <div className="nh-agency-setup-escort" key={index}>
            <div className="nh-agency-setup-escort-heading"><strong>Escort {index + 1}</strong>{escorts.length > 1 && <button type="button" className="nh-agency-remove-row" onClick={() => setEscorts(current => current.filter((_, i) => i !== index))}>Remove</button>}</div>
            <label className="model-form-field"><span>Display name</span><input maxLength={80} value={escort.name} onChange={event => updateEscort(index, "name", event.target.value)} placeholder="Escort display name" /></label>
            <label className="model-form-field"><span>Mobile number</span><input type="tel" maxLength={24} value={escort.phone} onChange={event => updateEscort(index, "phone", event.target.value)} placeholder="+254..." /></label>
            <label className="model-form-field"><span>Profile image (max 2 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => updateEscort(index, "image", event.target.files?.[0] || null)} />{escort.image && <small>{escort.image.name}</small>}</label>
          </div>)}</div>
          <button type="button" className="nh-agency-add-row" onClick={() => setEscorts(current => [...current, { name: "", phone: "", image: null }])} disabled={escorts.length >= 20}>+ Add escort</button>
          {escorts.some(item => item.name.trim() || item.phone.trim() || item.image) && <label className="model-choice nh-agency-adult-confirm"><input type="checkbox" checked={adultConfirmed} onChange={event => setAdultConfirmed(event.target.checked)} />I confirm every escort profile submitted here belongs to an adult aged 18 or over.</label>}
        </div>
        <div className="model-form-section">
          <h2>Choose your agency banner</h2>
          <p className="model-services-hint">Choose a ready-made design. Your agency name, location, selected services and phone number are placed into the banner automatically.</p>
          <div className="agency-banner-template-grid">
            {AGENCY_BANNER_TEMPLATES.map(template => <button type="button" key={template.id} className={`agency-banner-template ${bannerTemplate === template.id ? "selected" : ""}`} onClick={() => setBannerTemplate(template.id)} aria-pressed={bannerTemplate === template.id}>
              <AgencyBannerPreview templateId={template.id} name={form.name} location={form.area} services={bannerServices} phone={form.phone} />
              <span className="agency-banner-select-label">{bannerTemplate === template.id ? "✓ Selected" : "Select this banner"}</span>
            </button>)}
          </div>
          <div className="agency-banner-selected-preview">
            <span className="eyebrow">LIVE BANNER PREVIEW</span>
            <AgencyBannerPreview templateId={bannerTemplate} name={form.name} location={form.area} services={bannerServices} phone={form.phone} />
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
        <div className="model-form-actions"><button className="button primary" type="submit" disabled={busy || servicesLoading || !!servicesError}>{busy ? "Creating agency and escort profiles..." : "Create agency account"}</button></div>
      </form>
    </section>;
  return embedded ? agencyForm : <main className="page-content">{agencyForm}</main>;
}
