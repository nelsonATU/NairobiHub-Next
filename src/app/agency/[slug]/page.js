"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api";

function formatDay(value) {
  return String(value || "").replace(/_/g, " ").toLowerCase().replace(/\b\w/g, letter => letter.toUpperCase());
}

export default function AgencyPage() {
  const params = useParams();
  const slug = String(params?.slug || "");
  const [agency, setAgency] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEscort, setSelectedEscort] = useState(null);

  useEffect(() => {
    if (!slug) return undefined;
    let active = true;
    setLoading(true);
    setError("");
    setAgency(null);
    apiRequest(`/agencies/${encodeURIComponent(slug)}`)
      .then(result => { if (active) setAgency(result?.agency || result); })
      .catch(requestError => { if (active) setError(requestError.message || "Unable to load this agency."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    if (!selectedEscort) return undefined;
    const onKeyDown = event => { if (event.key === "Escape") setSelectedEscort(null); };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedEscort]);

  const listings = agency?.listings || [];
  const reviews = useMemo(() => listings.flatMap(listing =>
    (listing.reviews || []).map(review => ({ ...review, escortName: listing.name }))
  ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [listings]);
  const rating = reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length
    : 0;
  const services = [...new Set(listings.flatMap(listing => listing.services || []).filter(Boolean))].sort();
  const workingDays = [...new Set(listings.flatMap(listing => listing.workingDays || []).filter(Boolean))];
  const videos = listings.flatMap(listing => (listing.media || [])
    .filter(media => media.type === "VIDEO")
    .map(media => ({ ...media, escortName: listing.name, escortPhone: listing.phone, escortImage: listing.media?.find(item => item.type === "IMAGE")?.url })));

  if (loading) return <main className="page-content"><p role="status">Loading agency…</p></main>;
  if (error || !agency) return <main className="page-content"><Link className="back" href="/">← Back to directory</Link><div className="empty-state"><h1>Agency unavailable</h1><p role="alert">{error || "This agency could not be found."}</p></div></main>;

  const location = [agency.area, agency.county].filter(Boolean).join(", ");
  const faqs = [
    { question: "How can I contact this agency?", answer: agency.phone ? `Call the agency directly on ${agency.phone}.` : "The agency has not published a contact number yet." },
    { question: "Where is the agency located?", answer: location || "The agency has not published its location yet." },
    { question: "Which services are listed by this agency?", answer: services.length ? services.join(", ") + "." : "Service information has not been added to its escort listings yet." },
    { question: "Which days are the escorts available?", answer: workingDays.length ? workingDays.map(formatDay).join(", ") + "." : "Working days have not been specified on the escort listings." },
    { question: "How do I view an escort's photo and contact number?", answer: "Select an escort's photo to open the full-size image together with their name and phone number." },
  ];

  return <main className="page-content nh-agency-page">
    <Link className="back" href="/">← Back to directory</Link>
    {agency.bannerImageUrl && <div className="nh-agency-banner"><img src={agency.bannerImageUrl} alt={agency.name + " agency banner"} /></div>}

    <header className="nh-agency-profile-header">
      <div className="eyebrow">AGENCY PROFILE</div>
      <h1>{agency.name}</h1>
      {location && <p className="nh-agency-location">{location}</p>}
      {agency.phone && <a className="nh-agency-call" href={`tel:${agency.phone}`}>Call agency · {agency.phone}</a>}
      {agency.description && <p className="nh-agency-description">{agency.description}</p>}
      <div className="nh-agency-rating-summary" aria-label={reviews.length ? `Rated ${rating.toFixed(1)} out of 5 from ${reviews.length} reviews` : "No reviews yet"}>
        <strong>{reviews.length ? rating.toFixed(1) : "—"}</strong>
        <span className="nh-agency-stars" aria-hidden="true">★★★★★</span>
        <span>{reviews.length} {reviews.length === 1 ? "review" : "reviews"}</span>
      </div>
    </header>

    <section className="nh-agency-section">
      <div className="section-heading"><h2>Services</h2></div>
      {services.length ? <div className="nh-agency-tags">{services.map(service => <span key={service}>{service}</span>)}</div> : <p className="nh-agency-muted">Services have not been listed yet.</p>}
    </section>

    <section className="nh-agency-section">
      <div className="section-heading"><h2>Working days</h2></div>
      {workingDays.length ? <div className="nh-agency-tags">{workingDays.map(day => <span key={day}>{formatDay(day)}</span>)}</div> : <p className="nh-agency-muted">Working days have not been specified yet.</p>}
    </section>

    <section className="nh-agency-section">
      <div className="section-heading"><h2>Agency escorts</h2><span>{listings.length} profiles</span></div>
      {listings.length ? <div className="nh-agency-escort-grid">
        {listings.map(escort => {
          const image = escort.media?.find(item => item.type === "IMAGE")?.url || "/images/profile-placeholder.webp";
          return <article className="nh-agency-escort-card" key={escort.id}>
            <button type="button" className="nh-agency-escort-image" onClick={() => setSelectedEscort({ name: escort.name, phone: escort.phone, image })} aria-label={`Open full photo of ${escort.name}`}>
              <img src={image} alt={escort.name} loading="lazy" />
            </button>
            <div className="nh-agency-escort-copy">
              <strong>{escort.name}</strong>
              {escort.phone ? <a href={`tel:${escort.phone}`}>{escort.phone}</a> : <span className="nh-agency-muted">Phone number unavailable</span>}
            </div>
          </article>;
        })}
      </div> : <div className="empty-state"><p>No approved escorts are currently listed by this agency.</p></div>}
    </section>

    <section className="nh-agency-section">
      <div className="section-heading"><h2>Videos</h2><span>{videos.length} videos</span></div>
      {videos.length ? <div className="nh-agency-video-grid">{videos.map(video => <article className="nh-agency-video-card" key={video.id}>
        <video controls playsInline preload="metadata" poster={video.escortImage || undefined} src={video.url}>Your browser does not support video playback.</video>
        <div><strong>{video.escortName}</strong>{video.escortPhone && <a href={`tel:${video.escortPhone}`}>{video.escortPhone}</a>}</div>
      </article>)}</div> : <p className="nh-agency-muted">No videos have been published by this agency yet.</p>}
    </section>

    <section className="nh-agency-section">
      <div className="section-heading"><h2>Reviews and rating</h2><span>{reviews.length} reviews</span></div>
      <div className="nh-agency-review-summary"><strong>{reviews.length ? rating.toFixed(1) : "—"} / 5</strong><span className="nh-agency-stars">★★★★★</span><span>Based on approved reviews for this agency's escort listings.</span></div>
      {reviews.length ? <div className="nh-agency-reviews">{reviews.slice(0, 12).map(review => <article key={review.id}>
        <div><strong>{review.authorName || "Guest"}</strong><span className="nh-agency-stars">{"★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}{"☆".repeat(5 - Math.max(0, Math.min(5, Number(review.rating) || 0)))}</span></div>
        {review.title && <h3>{review.title}</h3>}
        <p>{review.content}</p>
        <small>Review for {review.escortName} · {new Date(review.createdAt).toLocaleDateString("en-KE")}</small>
      </article>)}</div> : <p className="nh-agency-muted">No approved reviews yet.</p>}
    </section>

    <section className="nh-agency-section nh-agency-faq">
      <div className="section-heading"><h2>Frequently asked questions</h2></div>
      {faqs.map((faq, index) => <details key={index}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
    </section>

    {selectedEscort && <div className="nh-agency-lightbox" role="dialog" aria-modal="true" aria-label={selectedEscort.name + " photo"} onClick={() => setSelectedEscort(null)}>
      <button type="button" className="nh-agency-lightbox-close" onClick={() => setSelectedEscort(null)} aria-label="Close photo">×</button>
      <div className="nh-agency-lightbox-content" onClick={event => event.stopPropagation()}>
        <img src={selectedEscort.image} alt={selectedEscort.name} />
        <div><strong>{selectedEscort.name}</strong>{selectedEscort.phone && <a href={`tel:${selectedEscort.phone}`}>{selectedEscort.phone}</a>}</div>
      </div>
    </div>}
  </main>;
}
