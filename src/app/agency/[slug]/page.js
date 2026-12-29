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
  const [commentForm, setCommentForm] = useState({ listingId: "", authorName: "", authorEmail: "", content: "" });
  const [reviewForm, setReviewForm] = useState({ listingId: "", authorName: "", authorEmail: "", title: "", content: "" });
  const [feedbackBusy, setFeedbackBusy] = useState("");
  const [feedbackNotice, setFeedbackNotice] = useState("");
  const [feedbackError, setFeedbackError] = useState("");

  async function loadAgency(currentSlug, active = () => true) {
    const result = await apiRequest(`/agencies/${encodeURIComponent(currentSlug)}`);
    if (active()) setAgency(result?.agency || result);
  }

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
  const comments = useMemo(() => listings.flatMap(listing =>
    (listing.comments || []).map(comment => ({ ...comment, escortName: listing.name }))
  ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [listings]);
  const reviews = useMemo(() => listings.flatMap(listing =>
    (listing.reviews || []).map(review => ({ ...review, escortName: listing.name }))
  ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [listings]);
  const services = [...new Set([...(agency?.services || []), ...listings.flatMap(listing => listing.services || [])].filter(Boolean))].sort();
  const workingDays = [...new Set([...(agency?.workingDays || []), ...listings.flatMap(listing => listing.workingDays || [])].filter(Boolean))];
  const videos = listings.flatMap(listing => (listing.media || [])
    .filter(media => media.type === "VIDEO")
    .map(media => ({ ...media, escortName: listing.name, escortPhone: listing.phone, escortImage: listing.media?.find(item => item.type === "IMAGE")?.url })));

  async function submitFeedback(kind, event) {
    event.preventDefault();
    const form = kind === "comments" ? commentForm : reviewForm;
    if (!form.listingId) {
      setFeedbackError("Choose which agency escort your feedback is about.");
      return;
    }
    setFeedbackBusy(kind);
    setFeedbackError("");
    setFeedbackNotice("");
    try {
      await apiRequest(`/feedback/listings/${encodeURIComponent(form.listingId)}/${kind}`, {
        method: "POST",
        body: JSON.stringify({
          authorName: form.authorName,
          authorEmail: form.authorEmail,
          content: form.content,
          ...(kind === "reviews" ? { title: form.title } : {}),
        }),
      });
      await loadAgency(slug);
      if (kind === "comments") setCommentForm(current => ({ ...current, content: "" }));
      else setReviewForm(current => ({ ...current, title: "", content: "" }));
      setFeedbackNotice(kind === "comments" ? "Your comment has been shared with the community." : "Your review has been shared with the community.");
    } catch (submitError) {
      setFeedbackError(submitError.message || "Your feedback could not be submitted. Please try again.");
    } finally {
      setFeedbackBusy("");
    }
  }

  if (loading) return <main className="page-content"><p role="status">Loading agency…</p></main>;
  if (error || !agency) return <main className="page-content"><Link className="back" href="/">← Back to directory</Link><div className="empty-state"><h1>Agency unavailable</h1><p role="alert">{error || "This agency could not be found."}</p></div></main>;

  const location = [agency.area, agency.county].filter(Boolean).join(", ");
  const generatedFaqs = [
    { question: "How can I contact this agency?", answer: agency.phone ? `Call the agency directly on ${agency.phone}.` : "The agency has not published a contact number yet." },
    { question: "Where is the agency located?", answer: location || "The agency has not published its location yet." },
    { question: "Which services are listed by this agency?", answer: services.length ? services.join(", ") + "." : "Service information has not been added to its escort listings yet." },
    { question: "Which days are the escorts available?", answer: workingDays.length ? workingDays.map(formatDay).join(", ") + "." : "Working days have not been specified on the escort listings." },
    { question: "How do I view an escort's photo and contact number?", answer: "Select an escort's photo to open the full-size image together with their name and phone number." },
  ];
  const faqs = Array.isArray(agency?.faqs) && agency.faqs.length
    ? [...agency.faqs, ...generatedFaqs.filter(faq => !agency.faqs.some(custom => custom.question?.trim().toLowerCase() === faq.question.toLowerCase()))]
    : generatedFaqs;

  return <main className="page-content nh-agency-page">
    <Link className="back" href="/">← Back to directory</Link>
    {agency.bannerImageUrl && <div className="nh-agency-banner"><img src={agency.bannerImageUrl} alt={agency.name + " agency banner"} /></div>}

    <header className="nh-agency-profile-header">
      <div className="eyebrow">AGENCY PROFILE</div>
      <h1>{agency.name}</h1>
      {location && <p className="nh-agency-location">{location}</p>}
      {agency.phone && <a className="nh-agency-call" href={`tel:${agency.phone}`}>Call agency · {agency.phone}</a>}
      {agency.description && <p className="nh-agency-description">{agency.description}</p>}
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

    <section className="nh-agency-section nh-agency-community">
      <div className="section-heading"><h2>Community comments</h2><span>{comments.length} comments</span></div>
      <p className="nh-agency-community-intro">Share useful, respectful feedback about your experience with this agency or its listed escorts.</p>
      <form className="nh-agency-feedback-form" onSubmit={event => submitFeedback("comments", event)}>
        <h3>Leave a comment</h3>
        <label>About which escort?
          <select required value={commentForm.listingId} onChange={event => setCommentForm(current => ({ ...current, listingId: event.target.value }))}>
            <option value="">Choose an escort</option>{listings.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <div className="nh-agency-feedback-fields">
          <label>Your name<input required minLength={2} maxLength={60} value={commentForm.authorName} onChange={event => setCommentForm(current => ({ ...current, authorName: event.target.value }))} /></label>
          <label>Email (optional)<input type="email" maxLength={254} value={commentForm.authorEmail} onChange={event => setCommentForm(current => ({ ...current, authorEmail: event.target.value }))} /></label>
        </div>
        <label>Your comment<textarea required minLength={5} maxLength={1500} rows={4} value={commentForm.content} onChange={event => setCommentForm(current => ({ ...current, content: event.target.value }))} placeholder="Share your community feedback…" /></label>
        <button type="submit" disabled={feedbackBusy === "comments" || !listings.length}>{feedbackBusy === "comments" ? "Posting…" : "Post comment"}</button>
      </form>
      {feedbackError && <p className="nh-agency-feedback-error" role="alert">{feedbackError}</p>}
      {feedbackNotice && <p className="nh-agency-feedback-success" role="status">{feedbackNotice}</p>}
      {comments.length ? <div className="nh-agency-feedback-list">{comments.map(comment => <article key={comment.id}>
        <div className="nh-agency-feedback-byline"><strong>{comment.authorName || "Community member"}</strong><small>About {comment.escortName} · {new Date(comment.createdAt).toLocaleDateString("en-KE")}</small></div>
        <p>{comment.content}</p>
        {(comment.replies || []).map(reply => <div className="nh-agency-feedback-reply" key={reply.id}><strong>{reply.authorName}</strong><p>{reply.content}</p></div>)}
      </article>)}</div> : <p className="nh-agency-muted">No community comments yet. Be the first to contribute.</p>}
    </section>

    <section className="nh-agency-section nh-agency-community">
      <div className="section-heading"><h2>Community reviews</h2><span>{reviews.length} reviews</span></div>
      <form className="nh-agency-feedback-form" onSubmit={event => submitFeedback("reviews", event)}>
        <h3>Write a review</h3>
        <label>About which escort?
          <select required value={reviewForm.listingId} onChange={event => setReviewForm(current => ({ ...current, listingId: event.target.value }))}>
            <option value="">Choose an escort</option>{listings.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <div className="nh-agency-feedback-fields">
          <label>Your name<input required minLength={2} maxLength={60} value={reviewForm.authorName} onChange={event => setReviewForm(current => ({ ...current, authorName: event.target.value }))} /></label>
          <label>Email (optional)<input type="email" maxLength={254} value={reviewForm.authorEmail} onChange={event => setReviewForm(current => ({ ...current, authorEmail: event.target.value }))} /></label>
        </div>
        <label>Review title (optional)<input maxLength={100} value={reviewForm.title} onChange={event => setReviewForm(current => ({ ...current, title: event.target.value }))} placeholder="Summarise your feedback" /></label>
        <label>Your review<textarea required minLength={10} maxLength={1500} rows={4} value={reviewForm.content} onChange={event => setReviewForm(current => ({ ...current, content: event.target.value }))} placeholder="Describe your experience…" /></label>
        <button type="submit" disabled={feedbackBusy === "reviews" || !listings.length}>{feedbackBusy === "reviews" ? "Submitting…" : "Submit review"}</button>
      </form>
      {reviews.length ? <div className="nh-agency-feedback-list">{reviews.map(review => <article key={review.id}>
        <div className="nh-agency-feedback-byline"><strong>{review.authorName || "Community member"}</strong><small>About {review.escortName} · {new Date(review.createdAt).toLocaleDateString("en-KE")}</small></div>
        {review.title && <h3>{review.title}</h3>}
        <p>{review.content}</p>
      </article>)}</div> : <p className="nh-agency-muted">No community reviews yet. Share the first review.</p>}
    </section>

    <section className="nh-agency-section nh-agency-faq">
      <div className="section-heading"><h2>Frequently asked questions</h2></div>
      {faqs.map((faq, index) => <details key={index} open><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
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
