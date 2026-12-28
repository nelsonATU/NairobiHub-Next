"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { upload } from "@vercel/blob/client";
import { useMemo } from "react";
import Cropper from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import "./cropper-responsive.css";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import AgencyRegistrationForm from "@/components/forms/AgencyRegistrationForm";


const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const bodyTypes = ["Skinny","Medium build","Athletic / muscular","Curvy","Big"];

const initial = {
  listingType: "INDEPENDENT", displayName: "", shortDescription: "", description: "",
  gender: "WOMAN", orientation: "STRAIGHT", interestedIn: "EVERYONE", age: "",
  heightCm: "", weightKg: "", bodyType: "Medium build", nationality: "Kenyan",
  phone: "", whatsapp: "", county: "", area: "", areaId: "", serviceIds: [], meetingOptions: ["INCALL", "OUTCALL"], incallRate: "", outcallRate: "", workingDays: [],
  workingHours: "", profilePhotoUrl: "", galleryImageUrls: [], introVideoUrl: "", agencyName: "", agencyEmail: "", agencyDescription: "",
};


const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_VIDEO_BYTES = 200 * 1024 * 1024;

function canvasToWebp(canvas, quality = 0.82) {
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (blob) resolve(blob);
    else reject(new Error("Image compression failed. Please choose another image."));
  }, "image/webp", quality));
}

async function compressImage(file, square = false) {
  if (!file || !file.type.startsWith("image/")) throw new Error("Choose a valid image file.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Each image must be 2 MB or smaller.");
  const bitmap = await createImageBitmap(file);
  const cropSize = Math.min(bitmap.width, bitmap.height);
  const sx = square ? (bitmap.width - cropSize) / 2 : 0;
  const sy = square ? (bitmap.height - cropSize) / 2 : 0;
  const sourceWidth = square ? cropSize : bitmap.width;
  const sourceHeight = square ? cropSize : bitmap.height;
  let scale = Math.min(1, 1600 / Math.max(sourceWidth, sourceHeight));
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  let blob;
  for (let attempt = 0; attempt < 4; attempt++) {
    canvas.width = Math.max(1, Math.round(sourceWidth * scale));
    canvas.height = Math.max(1, Math.round(sourceHeight * scale));
    ctx.drawImage(bitmap, sx, sy, sourceWidth, sourceHeight, 0, 0, canvas.width, canvas.height);
    blob = await canvasToWebp(canvas, [0.82, 0.74, 0.66, 0.58][attempt]);
    if (blob.size <= 2 * 1024 * 1024) break;
    scale *= 0.82;
  }
  bitmap.close?.();
  if (!blob || blob.size > 2 * 1024 * 1024) throw new Error("This image could not be compressed below 2 MB. Choose a smaller image.");
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp", lastModified: Date.now() });
}


async function createCroppedProfileImage(imageSrc, cropPixels, originalName) {
  const image = await createImageBitmap(await (await fetch(imageSrc)).blob());
  const canvas = document.createElement("canvas");
  canvas.width = cropPixels.width;
  canvas.height = cropPixels.height;
  const context = canvas.getContext("2d");
  context.drawImage(image, cropPixels.x, cropPixels.y, cropPixels.width, cropPixels.height, 0, 0, canvas.width, canvas.height);
  image.close?.();
  const blob = await canvasToWebp(canvas, 0.92);
  if (blob.size > MAX_IMAGE_BYTES) throw new Error("The cropped profile image exceeds 2 MB. Zoom out or choose a smaller image.");
  const baseName = originalName.split(".").slice(0, -1).join(".") || "profile";
  return new File([blob], baseName + "-profile.webp", { type: "image/webp", lastModified: Date.now() });
}

async function compressVideo(file) {
  if (!file || !file.type.startsWith("video/")) throw new Error("Choose a valid video file.");
  if (file.size > MAX_VIDEO_BYTES) throw new Error("Each video must be 200 MB or smaller before compression.");
  if (typeof MediaRecorder === "undefined") throw new Error("This browser cannot compress video. Please use a recent Chrome browser.");
  const sourceUrl = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.preload = "metadata";
  video.playsInline = true;
  video.src = sourceUrl;
  try {
    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;
      video.onerror = () => reject(new Error("The selected video could not be read."));
    });
    const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(2, Math.round(video.videoWidth * scale / 2) * 2);
    canvas.height = Math.max(2, Math.round(video.videoHeight * scale / 2) * 2);
    const ctx = canvas.getContext("2d");
    const videoStream = video.captureStream?.();
    if (!videoStream) throw new Error("This browser does not support video compression. Please use a recent Chrome browser.");
    const stream = canvas.captureStream(24);
    videoStream.getAudioTracks().forEach(track => stream.addTrack(track));
    const mimeType = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find(type => MediaRecorder.isTypeSupported(type));
    if (!mimeType) throw new Error("This browser does not support the required compressed video format.");
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 1200000, audioBitsPerSecond: 96000 });
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    const stopped = new Promise((resolve, reject) => {
      recorder.onerror = () => reject(new Error("Video compression failed. Please try a different video."));
      recorder.onstop = resolve;
    });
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
    const blob = new Blob(chunks, { type: mimeType });
    if (!blob.size) throw new Error("Video compression produced an empty file.");
    if (blob.size > MAX_VIDEO_BYTES) throw new Error("The compressed video is still larger than 200 MB.");
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webm", { type: "video/webm", lastModified: Date.now() });
  } finally {
    video.pause();
    video.src = "";
    URL.revokeObjectURL(sourceUrl);
  }
}

async function uploadProfileMedia(file, kind, userId, onProgress) {
  const ext = file.name.split(".").pop()?.toLowerCase() || (kind === "video" ? "webm" : "webp");
  const pathname = `model-profiles/${userId}/${kind}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const blob = await upload(pathname, file, {
    access: "public",
    handleUploadUrl: "/api/blob/upload",
    clientPayload: JSON.stringify({ kind }),
    onUploadProgress: event => onProgress?.(event.percentage),
  });
  return blob.url;
}

function Field({ label, children, required = false }) {
  return <label className="model-form-field"><span>{label}{required && <b> *</b>}</span>{children}</label>;
}

export default function JoinAsModelPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(initial);
  const [areaResults, setAreaResults] = useState([]);
  const [counties, setCounties] = useState([]);
  const [areaSearching, setAreaSearching] = useState(false);
  const [serviceOptions, setServiceOptions] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [pendingProfilePhoto, setPendingProfilePhoto] = useState(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [cropPixels, setCropPixels] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [videoFiles, setVideoFiles] = useState([]);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [mediaProgress, setMediaProgress] = useState("");
  const profilePreview = useMemo(() => profilePhoto ? URL.createObjectURL(profilePhoto) : "", [profilePhoto]);
  const pendingProfilePreview = useMemo(() => pendingProfilePhoto ? URL.createObjectURL(pendingProfilePhoto) : "", [pendingProfilePhoto]);
  const galleryPreviews = useMemo(() => galleryFiles.map(file => URL.createObjectURL(file)), [galleryFiles]);
  const videoPreviews = useMemo(() => videoFiles.map(file => URL.createObjectURL(file)), [videoFiles]);
  useEffect(() => () => { [profilePreview, pendingProfilePreview, ...videoPreviews, ...galleryPreviews].filter(Boolean).forEach(url => URL.revokeObjectURL(url)); }, [profilePreview, pendingProfilePreview, videoPreviews, galleryPreviews]);

  useEffect(() => {
    let active = true;
    apiRequest("/locations/counties").then(result => { if (active) setCounties(Array.isArray(result?.counties) ? result.counties : []); }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const requestedCounty = params.get("county") || "";
    const requestedArea = params.get("area") || "";
    if (!requestedCounty && !requestedArea) return () => { active = false; };
    if (requestedCounty) setForm(current => ({ ...current, county: requestedCounty }));
    if (requestedArea) {
      setForm(current => ({ ...current, area: requestedArea, areaId: "" }));
      apiRequest("/locations/areas/search?q=" + encodeURIComponent(requestedArea)).then(result => {
        if (!active) return;
        const match = (result?.areas || []).find(item =>
          item.name.toLowerCase() === requestedArea.toLowerCase() &&
          (!requestedCounty || item.county?.name?.toLowerCase() === requestedCounty.toLowerCase())
        );
        if (match) setForm(current => ({ ...current, county: match.county.name, area: match.name, areaId: match.id }));
      }).catch(() => {});
    }
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me").then(({ user: current }) => {
      if (!active) return;
      setUser(current);
      if (current?.role === "MODEL") router.replace("/model/dashboard");
      if (current?.role === "AGENCY_ADMIN") router.replace("/agency/dashboard");
    }).catch(() => { if (active) setUser(null); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router]);

  const set = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const onCropComplete = (_area, pixels) => setCropPixels(pixels);
  async function saveProfileCrop() {
    if (!pendingProfilePreview || !cropPixels || !pendingProfilePhoto) return;
    try {
      const cropped = await createCroppedProfileImage(pendingProfilePreview, cropPixels, pendingProfilePhoto.name);
      setProfilePhoto(cropped);
      setPendingProfilePhoto(null);
      setCropOpen(false);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setError("");
    } catch (err) { setError(err.message || "Could not crop this image."); }
  }

  useEffect(() => {
    let active = true;
    apiRequest("/services").then(result => {
      if (active) setServiceOptions(result.services || []);
    }).catch(() => {
      if (active) setError("Could not load the services list. Please refresh and try again.");
    }).finally(() => { if (active) setServicesLoading(false); });
    return () => { active = false; };
  }, []);

  const toggleService = id => setForm(current => ({
    ...current,
    serviceIds: current.serviceIds.includes(id)
      ? current.serviceIds.filter(item => item !== id)
      : [...current.serviceIds, id],
  }));

  useEffect(() => {
    const query = form.area.trim();
    if (query.length < 2 || form.areaId) { setAreaResults([]); return; }
    let active = true;
    const timer = setTimeout(async () => {
      setAreaSearching(true);
      try {
        const result = await apiRequest(`/locations/areas/search?q=${encodeURIComponent(query)}`);
        if (active) setAreaResults(result.areas || []);
      } catch {
        if (active) setAreaResults([]);
      } finally {
        if (active) setAreaSearching(false);
      }
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [form.area, form.areaId]);
  const toggleDay = day => setForm(current => ({
    ...current, workingDays: current.workingDays.includes(day)
      ? current.workingDays.filter(item => item !== day) : [...current.workingDays, day],
  }));

  async function submit(event) {
    event.preventDefault();
    if (!form.meetingOptions.length) {
      setError("Select at least one meeting option: incalls or outcalls.");
      return;
    }
    if (!profilePhoto) {
      setError("A profile picture is required before you can continue.");
      return;
    }
    setSubmitting(true);
    setMediaBusy(true);
    setError("");
    try {
      if (!form.areaId) throw new Error("Search for and select an area so we can automatically identify its county.");

      setMediaProgress("Compressing profile picture...");
      const compressedProfile = await compressImage(profilePhoto, true);
      setMediaProgress("Uploading profile picture...");
      const profilePhotoUrl = await uploadProfileMedia(
        compressedProfile, "image", user.id,
        percent => setMediaProgress("Uploading profile picture: " + Math.round(percent) + "%")
      );

      const galleryImageUrls = [];
      for (let i = 0; i < galleryFiles.length; i++) {
        setMediaProgress("Compressing gallery image " + (i + 1) + " of " + galleryFiles.length + "...");
        const compressed = await compressImage(galleryFiles[i]);
        setMediaProgress("Uploading gallery image " + (i + 1) + " of " + galleryFiles.length + "...");
        galleryImageUrls.push(await uploadProfileMedia(
          compressed, "image", user.id,
          percent => setMediaProgress("Uploading gallery image " + (i + 1) + ": " + Math.round(percent) + "%")
        ));
      }

      const portfolioVideoUrls = [];
      for (let i = 0; i < videoFiles.length; i++) {
        setMediaProgress("Compressing video " + (i + 1) + " of " + videoFiles.length + "...");
        const compressedVideo = await compressVideo(videoFiles[i]);
        setMediaProgress("Uploading video " + (i + 1) + " of " + videoFiles.length + "...");
        portfolioVideoUrls.push(await uploadProfileMedia(
          compressedVideo, "video", user.id,
          percent => setMediaProgress("Uploading video " + (i + 1) + ": " + Math.round(percent) + "%")
        ));
      }
      const introVideoUrl = portfolioVideoUrls[0];

      const {
        profilePhotoUrl: unusedPhotoUrl,
        galleryImageUrls: unusedGalleryUrls,
        introVideoUrl: unusedVideoUrl,
        portfolioVideoUrls: unusedPortfolioVideos,
        ...formData
      } = form;
      const payload = {
        ...formData,
        profilePhotoUrl,
        galleryImageUrls,
        ...(introVideoUrl ? { introVideoUrl } : {}),
        portfolioVideoUrls,
        meetingOptions: form.meetingOptions,
        incallRate: form.incallRate === "" ? undefined : Number(form.incallRate),
        outcallRate: form.outcallRate === "" ? undefined : Number(form.outcallRate),
        age: form.age ? Number(form.age) : undefined,
        heightCm: form.heightCm ? Number(form.heightCm) : undefined,
        weightKg: form.weightKg ? Number(form.weightKg) : undefined,
        serviceIds: form.serviceIds,
        workingDays: form.workingDays,
      };
      if (!payload.agencyEmail) delete payload.agencyEmail;
      await apiRequest("/auth/become-model", { method: "POST", body: JSON.stringify(payload) });
      window.location.assign(form.listingType === "AGENCY" ? "/agency/dashboard" : "/model/dashboard");
    } catch (err) {
      setError(err.message || "We could not create your model profile. Please check the form and try again.");
      setSubmitting(false);
      setMediaBusy(false);
      setMediaProgress("");
    }
  }

  if (loading) return <main className="page-content"><div className="empty-state">Checking your account...</div></main>;
  if (!user) return <main className="page-content"><section className="auth-card wide model-apply-card"><h1>Join NairobiHub</h1><p>Sign in to your member account before creating a model or agency profile.</p><div className="model-form-actions"><Link className="button primary" href="/signin">Sign in</Link><Link className="button" href="/create-account">Create account</Link></div></section></main>;
  if (user.role !== "USER") return <main className="page-content"><section className="auth-card wide model-apply-card"><h1>Account already upgraded</h1><p>This account already has the role {user.role}.</p><Link className="button primary" href={user.role === "AGENCY_ADMIN" ? "/agency/dashboard" : "/model/dashboard"}>Open dashboard</Link></section></main>;

  if (form.listingType === "AGENCY") return <main className="page-content">
    <section className="auth-card wide model-apply-card">
      <div className="eyebrow">NAIROBIHUB ADVERTISER PROGRAM</div>
      <h1>Register your agency</h1>
      <p className="lead">Enter your agency details below. After registration, you can add and manage individual listings from your agency dashboard.</p>
      <div className="model-form-section">
        <h2>Advertiser type</h2>
        <RadioGroup value={form.listingType} onValueChange={value => set("listingType", value)} className="model-type-options">
          <label className={form.listingType === "INDEPENDENT" ? "selected" : ""}><RadioGroupItem value="INDEPENDENT" aria-label="Independent model" /><strong>Independent model</strong><small>Create and manage your own individual profile and adverts.</small></label>
          <label className={form.listingType === "AGENCY" ? "selected" : ""}><RadioGroupItem value="AGENCY" aria-label="Agency" /><strong>Agency</strong><small>Register an agency account to manage agency details and listings.</small></label>
        </RadioGroup>
      </div>
    </section>
    <AgencyRegistrationForm embedded />
  </main>;

  return <main className="page-content">
    <section className="auth-card wide model-apply-card">
      <div className="eyebrow">NAIROBIHUB ADVERTISER PROGRAM</div>
      <h1>Create your advertiser profile</h1>
      <p className="lead">Choose whether you are registering as an independent model or an agency. Your account is upgraded only after the required profile information is submitted successfully.</p>
      <form className="model-profile-form" onSubmit={submit}>
        <div className="model-form-section">
          <h2>Advertiser type</h2>
          <RadioGroup value={form.listingType} onValueChange={value => set("listingType", value)} className="model-type-options">
            <label className={form.listingType === "INDEPENDENT" ? "selected" : ""}><RadioGroupItem value="INDEPENDENT" aria-label="Independent model" /><strong>Independent model</strong><small>Create and manage your own individual profile and adverts.</small></label>
            <label className={form.listingType === "AGENCY" ? "selected" : ""}><RadioGroupItem value="AGENCY" aria-label="Agency" /><strong>Agency</strong><small>Register an agency account to manage agency details and listings.</small></label>
          </RadioGroup>
        </div>

        {form.listingType === "AGENCY" && <div className="model-form-section">
          <h2>Agency information</h2>
          <div className="model-form-grid">
            <Field label="Agency name" required><input required value={form.agencyName} onChange={e => set("agencyName",e.target.value)} placeholder="Your agency name"/></Field>
            <Field label="Agency email"><input type="email" value={form.agencyEmail} onChange={e => set("agencyEmail",e.target.value)} placeholder="agency@example.com"/></Field>
            <Field label="Agency description"><textarea value={form.agencyDescription} onChange={e => set("agencyDescription",e.target.value)} rows={3} placeholder="Briefly describe your agency"/></Field>
          </div>
        </div>}

        <div className="model-form-section">
          <h2>{form.listingType === "AGENCY" ? "Account representative profile" : "Your model profile"}</h2>
          <div className="model-form-grid">
            <Field label={form.listingType === "AGENCY" ? "Contact person / profile name" : "Display name"} required><input required minLength={2} maxLength={100} value={form.displayName} onChange={e => set("displayName",e.target.value)} placeholder="Name shown on your profile"/></Field>
            <Field label="Phone number" required><input required type="tel" value={form.phone} onChange={e => set("phone",e.target.value)} placeholder="+254..."/></Field>
            <Field label="WhatsApp number"><input type="tel" value={form.whatsapp} onChange={e => set("whatsapp",e.target.value)} placeholder="+254..."/></Field>
            <Field label="Short description"><input maxLength={180} value={form.shortDescription} onChange={e => set("shortDescription",e.target.value)} placeholder="A short introduction"/></Field>
            <Field label="About"><textarea rows={4} value={form.description} onChange={e => set("description",e.target.value)} placeholder="Tell visitors about the profile"/></Field>
            <Field label="Gender"><select value={form.gender} onChange={e => set("gender",e.target.value)}><option value="WOMAN">Woman</option><option value="MAN">Man</option><option value="TRANSGENDER">Transgender</option><option value="OTHER">Other</option></select></Field>
            <Field label="Orientation"><select value={form.orientation} onChange={e => set("orientation",e.target.value)}><option value="STRAIGHT">Straight</option><option value="GAY">Gay</option><option value="BISEXUAL">Bisexual</option><option value="OTHER">Other</option></select></Field>
            <Field label="Interested in"><select value={form.interestedIn} onChange={e => set("interestedIn",e.target.value)}><option value="EVERYONE">Everyone</option><option value="WOMEN">Women</option><option value="MEN">Men</option><option value="TRANSGENDER">Transgender</option></select></Field>
            <Field label="Age (18+)" required={form.listingType === "INDEPENDENT"}><input required={form.listingType === "INDEPENDENT"} type="number" min="18" max="99" value={form.age} onChange={e => set("age",e.target.value)} placeholder="18 or above"/></Field>
            <Field label="Height (cm)"><input type="number" min="100" max="250" value={form.heightCm} onChange={e => set("heightCm",e.target.value)} placeholder="Height in centimetres"/></Field>
            <Field label="Weight (kg)"><input type="number" min="30" max="300" value={form.weightKg} onChange={e => set("weightKg",e.target.value)} placeholder="Weight in kilograms"/></Field>
            <Field label="Body type"><select value={form.bodyType} onChange={e => set("bodyType",e.target.value)}>{bodyTypes.map(item => <option key={item}>{item}</option>)}</select></Field>
            <Field label="Nationality"><input value={form.nationality} onChange={e => set("nationality",e.target.value)} placeholder="Nationality"/></Field>
          </div>
        </div>

        <div className="model-form-section">
          <h2>Profile media</h2>
          <p className="model-media-note">Images are cropped/resized and compressed to WebP. Videos are compressed in your browser before upload.</p>
          <div className="model-media-grid">
            <div className="model-media-upload">
              <label className="model-form-field">
                <span>Main profile image <b>*</b></span>
                <input type="file" accept="image/jpeg,image/png,image/webp" required onChange={event => { const file = event.target.files?.[0] || null; if (file && file.size > MAX_IMAGE_BYTES) { setError("Main profile image must be 2 MB or smaller."); event.target.value = ""; return; } if (file) { setPendingProfilePhoto(file); setCropOpen(true); setCrop({ x: 0, y: 0 }); setZoom(1); setCropPixels(null); } }} />
              </label>
              {profilePreview && <><img className="model-media-profile-preview" src={profilePreview} alt="Cropped profile picture preview" /><button type="button" className="model-crop-again" onClick={() => { setPendingProfilePhoto(profilePhoto); setCropOpen(true); }}>Adjust crop</button></>}
              {cropOpen && pendingProfilePreview && <div className="model-crop-overlay" role="dialog" aria-modal="true" aria-label="Crop profile image"><div className="model-crop-dialog"><h3>Crop your profile image</h3><p>Move the image to centre the important parts. Pinch or use the zoom slider to adjust.</p><div className="model-crop-stage"><Cropper image={pendingProfilePreview} crop={crop} zoom={zoom} aspect={1} showGrid={true} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={onCropComplete} /></div><label className="model-crop-zoom">Zoom <input type="range" min="1" max="3" step="0.01" value={zoom} onChange={event => setZoom(Number(event.target.value))} /></label><div className="model-crop-actions"><button type="button" onClick={() => { setCropOpen(false); setPendingProfilePhoto(null); }}>Cancel</button><button type="button" className="button primary" onClick={saveProfileCrop}>Use this crop</button></div></div></div> }
              <small>Required · JPG, PNG or WebP · maximum 2 MB · crop and position your image before saving</small>
            </div>
            <div className="model-media-upload">
              <label className="model-form-field">
                <span>Additional photos</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => { const files = Array.from(event.target.files || []); if (files.length > 10 || files.some(file => file.size > MAX_IMAGE_BYTES)) { setError("Choose up to 10 portfolio photos, each no larger than 2 MB."); event.target.value = ""; return; } setError(""); setGalleryFiles(files.slice(0, 10)); }} />
              </label>
              <small>Optional · up to 10 photos · JPG, PNG or WebP · maximum 2 MB each</small>
              {galleryPreviews.length > 0 && <div className="model-media-gallery">{galleryPreviews.map((src, index) => <img key={src} src={src} alt={"Gallery preview " + (index + 1)} />)}</div>}
            </div>
            <div className="model-media-upload model-media-video">
              <label className="model-form-field">
                <span>Optional portfolio videos</span>
                <input type="file" accept="video/mp4,video/webm,video/quicktime" multiple onChange={event => { const files = Array.from(event.target.files || []); if (files.length > 5 || files.some(file => file.size > MAX_VIDEO_BYTES)) { setError("Choose up to 5 videos, each no larger than 200 MB."); event.target.value = ""; return; } setError(""); setVideoFiles(files); }} />
              </label>
              <small>Optional · up to 5 videos · MP4, MOV or WebM · maximum 200 MB each. Videos are compressed before upload.</small>
              {videoPreviews.length > 0 && <div className="model-media-video-list">{videoPreviews.map((src, index) => <video key={src} className="model-media-video-preview" src={src} controls playsInline />)}</div>}
            </div>
          </div>
          {mediaProgress && <p className="model-media-progress" role="status">{mediaProgress}</p>}
        </div>

        <div className="model-form-section">
          <h2>Location and availability</h2>
          <div className="model-form-grid">
            <Field label="County" required><select required value={form.county} onChange={e => { setForm(current => ({ ...current, county: e.target.value, area: "", areaId: "" })); setAreaResults([]); }}><option value="">Select county</option>{counties.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}</select></Field>
            <Field label="Area / estate / town" required><div className="nh-area-search"><input required autoComplete="off" value={form.area} onChange={e => { setForm(current => ({ ...current, area: e.target.value, areaId: "" })); setAreaResults([]); }} placeholder="Search an area, estate or town"/>{areaSearching && <small>Searching areas...</small>}{areaResults.filter(item => !form.county || item.county?.name?.toLowerCase() === form.county.toLowerCase()).length > 0 && <div className="nh-area-results" role="listbox">{areaResults.filter(item => !form.county || item.county?.name?.toLowerCase() === form.county.toLowerCase()).map(item => <button type="button" key={item.id} onClick={() => { setForm(current => ({ ...current, area: item.name, areaId: item.id, county: item.county.name })); setAreaResults([]); }}><strong>{item.name}</strong><span>{item.county.name} County{item.subCounty ? " · " + item.subCounty : ""}</span></button>)}</div>}</div></Field>
            
            <Field label="Working hours"><input value={form.workingHours} onChange={e => set("workingHours",e.target.value)} placeholder="e.g. 9:00 AM - 6:00 PM"/></Field>
          </div>
          <div className="model-services-picker">
            <span className="model-services-label">Select all the services you offer</span>
            <p className="model-services-hint">Select all services that apply to this profile.</p>
            {servicesLoading ? <small>Loading services...</small> : serviceOptions.length ? (
              <div className="model-services-options">
                {serviceOptions.map(service => (
                  <label key={service.id} className={form.serviceIds.includes(service.id) ? "selected" : ""}>
                    <Checkbox checked={form.serviceIds.includes(service.id)} onCheckedChange={() => toggleService(service.id)} aria-label={service.name} />
                    <span><strong>{service.name}</strong></span>
                  </label>
                ))}
              </div>
            ) : <p className="model-services-hint">No services are currently available. Please try again later.</p>}
          </div>
          <div className="model-meeting-options">
            <span className="model-services-label">Where do you meet clients?</span>
            <p className="model-services-hint">Select at least one option. You can choose both.</p>
            <div className="model-services-options">
              <label className={form.meetingOptions.includes("INCALL") ? "selected" : ""}>
                <Checkbox checked={form.meetingOptions.includes("INCALL")} onCheckedChange={checked => set("meetingOptions", checked ? [...form.meetingOptions, "INCALL"] : form.meetingOptions.filter(item => item !== "INCALL"))} />
                <span><strong>Incalls</strong><small>Clients come to you</small></span>
              </label>
              <label className={form.meetingOptions.includes("OUTCALL") ? "selected" : ""}>
                <Checkbox checked={form.meetingOptions.includes("OUTCALL")} onCheckedChange={checked => set("meetingOptions", checked ? [...form.meetingOptions, "OUTCALL"] : form.meetingOptions.filter(item => item !== "OUTCALL"))} />
                <span><strong>Outcalls</strong><small>You travel to the client</small></span>
              </label>
            </div>
            {form.meetingOptions.length === 0 && <p className="model-form-error">At least one meeting option must stay selected.</p>}
            <div className="model-form-grid model-rate-grid">
              <Field label="Incall rate (Ksh/hour, optional)"><input type="number" min="0" step="1" value={form.incallRate} onChange={event => set("incallRate", event.target.value)} placeholder="e.g. 5000" /></Field>
              <Field label="Outcall rate (Ksh/hour, optional)"><input type="number" min="0" step="1" value={form.outcallRate} onChange={event => set("outcallRate", event.target.value)} placeholder="e.g. 7000" /></Field>
            </div>
            <p className="model-services-hint">Shown on your profile as a starting rate. Clients confirm rates directly with you.</p>
          </div>
          <div className="model-days"><span>Working days</span><div>{days.map(day => <label key={day}><Checkbox checked={form.workingDays.includes(day)} onCheckedChange={() => toggleDay(day)} aria-label={day} />{day}</label>)}</div></div>
        </div>

        <p className="model-field-hint">You must be at least 18 years old to advertise. Submit accurate information and only content you have the right to publish. Agency submissions create an Agency account; independent submissions create a Model account.</p>
        {error && <p className="model-form-error" role="alert">{error}</p>}
        <div className="model-form-actions"><button className="button primary" type="submit" disabled={submitting || mediaBusy}>{submitting ? "Creating profile..." : form.listingType === "AGENCY" ? "Create agency account" : "Upgrade to model account"}</button></div>
      </form>
    </section>
  </main>;
}
