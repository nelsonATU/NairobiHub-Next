"use client";

import { useState } from "react";
import Link from "next/link";
import { upload } from "@vercel/blob/client";
import { apiRequest } from "@/lib/api";

export default function AgencyEscortForm() {
  const [form, setForm] = useState({ displayName: "", phone: "", age: "", county: "", area: "", gender: "WOMAN", description: "", bodyType: "", interestedIn: "EVERYONE", services: [], workingDays: [], workingHours: "" });
  const [file, setFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const services = ["In-call", "Out-call", "Overnight", "Massage", "Travel companion", "Video call"];
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const toggle = (key, value) => update(key, form[key].includes(value) ? form[key].filter(item => item !== value) : [...form[key], value]);

  async function handleFileChange(event) {
    const selected = event.target.files?.[0];
    setFile(selected || null);
    setImageUrl("");
    setError("");
    if (!selected) return;
    if (selected.type !== "image/webp") {
      setError("Please choose a WebP profile image. Convert JPG or PNG to WebP before uploading.");
      setFile(null);
      event.target.value = "";
      return;
    }
    if (selected.size > 2 * 1024 * 1024) {
      setError("The profile image must be 2 MB or smaller.");
      setFile(null);
      event.target.value = "";
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!file) { setError("Choose a WebP profile image."); return; }
    if (Number(form.age) < 18) { setError("The profile must belong to an adult aged 18 or over."); return; }
    if (!form.services.length || !form.workingDays.length) { setError("Select at least one service and one working day."); return; }
    setSaving(true);
    try {
      setUploading(true);
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const blob = await upload(`model-profiles/${(await apiRequest("/auth/me")).user.id}/image/${Date.now()}-${safeName}`, file, {
        access: "public",
        handleUploadUrl: "/api/blob/upload",
        contentType: "image/webp",
        clientPayload: JSON.stringify({ kind: "image" }),
      });
      setImageUrl(blob.url);
      setUploading(false);
      await apiRequest("/agencies/mine/listings", {
        method: "POST",
        body: JSON.stringify({ ...form, age: Number(form.age), profileImageUrl: blob.url }),
      });
      setSuccess("Escort profile saved. It is pending review and will appear publicly only after approval and an active subscription.");
      setForm({ displayName: "", phone: "", age: "", county: "", area: "", gender: "WOMAN", description: "", bodyType: "", interestedIn: "EVERYONE", services: [], workingDays: [], workingHours: "" });
      setFile(null);
      setImageUrl("");
      event.target.reset();
    } catch (err) {
      setError(err.message || "Could not save the escort profile.");
    } finally {
      setUploading(false);
      setSaving(false);
    }
  }

  return <main className="page-content">
    <section className="auth-card wide model-apply-card">
      <div className="eyebrow">AGENCY MANAGEMENT</div>
      <h1>Add an escort profile</h1>
      <p className="lead">Add a listing to your agency. This does not create a separate user account or send an invitation to an existing profile owner.</p>
      <form className="model-profile-form" onSubmit={submit}>
        <div className="model-form-section"><h2>Profile details</h2><div className="model-form-grid">
          <label className="model-form-field"><span>Display name *</span><input required minLength={2} maxLength={80} value={form.displayName} onChange={e => update("displayName", e.target.value)} /></label>
          <label className="model-form-field"><span>Phone number *</span><input required type="tel" value={form.phone} onChange={e => update("phone", e.target.value)} placeholder="+254..." /></label>
          <label className="model-form-field"><span>Age *</span><input required type="number" min="18" max="99" value={form.age} onChange={e => update("age", e.target.value)} /></label>
          <label className="model-form-field"><span>Gender *</span><select value={form.gender} onChange={e => update("gender", e.target.value)}><option value="WOMAN">Woman</option><option value="MAN">Man</option><option value="TRANSGENDER">Transgender</option></select></label>
          <label className="model-form-field"><span>County *</span><input required value={form.county} onChange={e => update("county", e.target.value)} /></label>
          <label className="model-form-field"><span>Area / town *</span><input required value={form.area} onChange={e => update("area", e.target.value)} /></label>
          <label className="model-form-field"><span>Body type</span><input value={form.bodyType} onChange={e => update("bodyType", e.target.value)} /></label>
          <label className="model-form-field"><span>Interested in</span><select value={form.interestedIn} onChange={e => update("interestedIn", e.target.value)}><option value="EVERYONE">Everyone</option><option value="WOMEN">Women</option><option value="MEN">Men</option><option value="TRANSGENDER">Transgender</option></select></label>
          <label className="model-form-field model-full-field"><span>Description</span><textarea rows={4} maxLength={600} value={form.description} onChange={e => update("description", e.target.value)} /></label>
        </div></div>
        <div className="model-form-section"><h2>Profile image</h2><p className="model-services-hint">Required · WebP · maximum 2 MB.</p><input required type="file" accept="image/webp" onChange={handleFileChange} />{file && <p className="model-services-hint">{file.name}</p>}</div>
        <div className="model-form-section"><h2>Services</h2><div className="model-choice-grid">{services.map(item => <label className="model-choice" key={item}><input type="checkbox" checked={form.services.includes(item)} onChange={() => toggle("services", item)} />{item}</label>)}</div></div>
        <div className="model-form-section"><h2>Working days</h2><div className="model-choice-grid">{days.map(item => <label className="model-choice" key={item}><input type="checkbox" checked={form.workingDays.includes(item)} onChange={() => toggle("workingDays", item)} />{item}</label>)}</div><label className="model-form-field"><span>Working hours</span><input value={form.workingHours} onChange={e => update("workingHours", e.target.value)} placeholder="e.g. 10:00 AM – 8:00 PM" /></label></div>
        {error && <p className="model-form-error" role="alert">{error}</p>}
        {success && <p role="status">{success}</p>}
        <div className="model-form-actions"><Link className="button" href="/agency/dashboard">Back to dashboard</Link><button className="button primary" type="submit" disabled={saving}>{uploading ? "Uploading image..." : saving ? "Saving profile..." : "Save escort profile"}</button></div>
      </form>
    </section>
  </main>;
}
