"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { upload } from "@vercel/blob/client";
import { apiRequest } from "@/lib/api";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

async function toWebp(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(new File([blob], "profile.webp", { type: "image/webp" })) : reject(new Error("Could not process this image.")), "image/webp", 0.86));
}

export default function AgencyEscortForm() {
  const [form, setForm] = useState({ name: "", phone: "", age: "18", gender: "WOMAN", orientation: "STRAIGHT", area: "", areaId: "", description: "", bodyType: "", services: "", workingDays: [] });
  const [areas, setAreas] = useState([]);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (form.area.trim().length < 2 || form.areaId) { setAreas([]); return; }
    let active = true;
    const timer = setTimeout(() => apiRequest("/locations/areas/search?q=" + encodeURIComponent(form.area)).then(r => { if (active) setAreas(r.areas || []); }).catch(() => { if (active) setAreas([]); }), 250);
    return () => { active = false; clearTimeout(timer); };
  }, [form.area, form.areaId]);
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }));
  async function submit(event) {
    event.preventDefault();
    if (!file) { setError("Choose a profile image."); return; }
    if (Number(form.age) < 18) { setError("The profile must belong to an adult aged 18 or over."); return; }
    if (!form.areaId) { setError("Select an area from the location suggestions."); return; }
    setBusy(true); setError("");
    try {
      const image = await toWebp(file);
      const blob = await upload(`model-profiles/${(await apiRequest("/auth/me")).user.id}/image/${Date.now()}-profile.webp`, image, {
        access: "public", handleUploadUrl: "/api/blob/upload", contentType: "image/webp",
        clientPayload: JSON.stringify({ kind: "image" }),
      });
      const services = form.services.split(",").map(value => value.trim()).filter(Boolean);
      await apiRequest("/agencies/mine/listings", {
        method: "POST",
        body: JSON.stringify({
          name: form.name, phone: form.phone, age: Number(form.age), gender: form.gender,
          orientation: form.orientation, areaId: form.areaId, profileImageUrl: blob.url,
          description: form.description, bodyType: form.bodyType, services,
          workingDays: form.workingDays,
        }),
      });
      window.location.assign("/agency/dashboard");
    } catch (err) {
      setError(err.message || "Could not add this profile.");
      setBusy(false);
    }
  }
  return <main className="page-content"><section className="auth-card wide model-apply-card">
    <Link className="back" href="/agency/dashboard">← Agency dashboard</Link>
    <div className="eyebrow">AGENCY MANAGEMENT</div><h1>Add an escort profile</h1>
    <p className="lead">Create a profile under your agency. The profile will be submitted for review and will appear publicly after approval and subscription activation.</p>
    <form className="model-profile-form" onSubmit={submit}>
      <div className="model-form-grid">
        <label className="model-form-field"><span>Display name *</span><input required minLength={2} maxLength={80} value={form.name} onChange={e => update("name", e.target.value)} /></label>
        <label className="model-form-field"><span>Contact phone *</span><input required type="tel" value={form.phone} onChange={e => update("phone", e.target.value)} /></label>
        <label className="model-form-field"><span>Age *</span><input required type="number" min="18" max="99" value={form.age} onChange={e => update("age", e.target.value)} /></label>
        <label className="model-form-field"><span>Gender *</span><select value={form.gender} onChange={e => update("gender", e.target.value)}><option value="WOMAN">Woman</option><option value="MAN">Man</option><option value="TRANSGENDER">Transgender</option><option value="OTHER">Other</option></select></label>
        <label className="model-form-field"><span>Orientation</span><select value={form.orientation} onChange={e => update("orientation", e.target.value)}><option value="STRAIGHT">Straight</option><option value="GAY">Gay</option><option value="BISEXUAL">Bisexual</option><option value="OTHER">Other</option></select></label>
        <label className="model-form-field"><span>Body type</span><input value={form.bodyType} onChange={e => update("bodyType", e.target.value)} maxLength={60} /></label>
        <label className="model-form-field model-full-field"><span>Area / town *</span><div className="nh-area-search"><input required autoComplete="off" value={form.area} onChange={e => { update("area", e.target.value); update("areaId", ""); }} placeholder="Search an area, estate or town" />{areas.length > 0 && <div className="nh-area-results" role="listbox">{areas.map(area => <button type="button" key={area.id} onClick={() => { update("area", area.name + ", " + area.county.name + " County"); update("areaId", area.id); setAreas([]); }}><strong>{area.name}</strong><span>{area.county.name} County</span></button>)}</div>}</div></label>
        <label className="model-form-field model-full-field"><span>Profile description</span><textarea rows="4" maxLength={600} value={form.description} onChange={e => update("description", e.target.value)} /></label>
        <label className="model-form-field model-full-field"><span>Services (comma separated)</span><input value={form.services} onChange={e => update("services", e.target.value)} placeholder="In-call, Out-call" /></label>
        <div className="model-form-field model-full-field"><span>Working days</span><div className="model-choice-grid">{days.map(day => <label className="model-choice" key={day}><input type="checkbox" checked={form.workingDays.includes(day)} onChange={e => update("workingDays", e.target.checked ? [...form.workingDays, day] : form.workingDays.filter(value => value !== day))} />{day}</label>)}</div></div>
        <label className="model-form-field model-full-field"><span>Profile image * (max 2 MB)</span><input required type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFile(e.target.files?.[0] || null)} />{file && <small>{file.name}</small>}</label>
      </div>
      {error && <p className="model-form-error" role="alert">{error}</p>}
      <div className="model-form-actions"><button className="button primary" type="submit" disabled={busy}>{busy ? "Uploading and creating profile..." : "Create escort profile"}</button></div>
    </form>
  </section></main>;
}
