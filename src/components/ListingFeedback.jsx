"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

const emptyFeedback = { comments: [], reviews: [], summary: { reviewCount: 0, averageRating: null } };

function Stars({ value = 0, interactive = false, onChange }) {
  return <span className={interactive ? "nh-feedback-stars interactive" : "nh-feedback-stars"} aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) => interactive
      ? <button key={star} type="button" aria-label={`${star} star`} aria-pressed={value === star} onClick={() => onChange(star)}>{star <= value ? "★" : "☆"}</button>
      : <span key={star}>{star <= value ? "★" : "☆"}</span>)}
  </span>;
}

function ReportForm({ target, onCancel, onSubmit }) {
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try { await onSubmit(target, reason); setMessage("Report submitted. Thank you."); setReason(""); }
    catch (error) { setMessage(error.message || "Unable to submit report."); }
    finally { setBusy(false); }
  }
  return <form className="nh-feedback-report" onSubmit={submit}>
    <label>Why are you reporting this? <textarea required minLength={5} maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Describe the concern…" /></label>
    {message && <p role="status">{message}</p>}
    <div><button type="submit" disabled={busy}>{busy ? "Sending…" : "Send report"}</button><button type="button" className="nh-feedback-quiet" onClick={onCancel}>Cancel</button></div>
  </form>;
}

export default function ListingFeedback({ targetType = "listings", targetId }) {
  const [feedback, setFeedback] = useState(emptyFeedback);
  const [tab, setTab] = useState("discussion");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [replyTo, setReplyTo] = useState(null);
  const [ownerReplyTo, setOwnerReplyTo] = useState(null);
  const [ownerReplyContent, setOwnerReplyContent] = useState("");
  const [reportTarget, setReportTarget] = useState(null);
  const [comment, setComment] = useState({ authorName: "", authorEmail: "", content: "" });
  const [review, setReview] = useState({ authorName: "", authorEmail: "", rating: 5, title: "", content: "" });

  const endpoint = `/feedback/${targetType}/${encodeURIComponent(targetId || "")}`;
  const refresh = useCallback(async () => {
    if (!targetId) return;
    const result = await apiRequest(endpoint);
    setFeedback({ ...emptyFeedback, ...result, summary: { ...emptyFeedback.summary, ...result.summary } });
  }, [endpoint, targetId]);

  useEffect(() => {
    let active = true;
    if (!targetId) { setLoading(false); return; }
    setLoading(true); setError("");
    apiRequest(endpoint)
      .then((result) => { if (active) setFeedback({ ...emptyFeedback, ...result, summary: { ...emptyFeedback.summary, ...result.summary } }); })
      .catch((requestError) => { if (active) setError(requestError.message || "Feedback could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [endpoint, targetId]);

  async function submitComment(event) {
    event.preventDefault(); setBusy(true); setNotice(""); setError("");
    try {
      await apiRequest(`${endpoint}/comments`, { method: "POST", body: JSON.stringify({ ...comment, parentId: replyTo || undefined, website: event.currentTarget.elements.website?.value || "" }) });
      setComment({ authorName: "", authorEmail: "", content: "" }); setReplyTo(null);
      setNotice("Your comment has been received and will appear after moderation.");
      await refresh();
    } catch (requestError) { setError(requestError.message || "Unable to submit your comment."); }
    finally { setBusy(false); }
  }

  async function submitOwnerReply(event) {
    event.preventDefault(); setBusy(true); setNotice(""); setError("");
    try {
      await apiRequest(`/feedback/comments/${encodeURIComponent(ownerReplyTo)}/replies`, {
        method: "POST", body: JSON.stringify({ content: ownerReplyContent }),
      });
      setOwnerReplyTo(null); setOwnerReplyContent("");
      setNotice("Your official response has been submitted for moderation.");
      await refresh();
    } catch (requestError) { setError(requestError.message || "Only the listing owner can post an official response. Sign in with the owner account."); }
    finally { setBusy(false); }
  }

  async function submitReview(event) {
    event.preventDefault(); setBusy(true); setNotice(""); setError("");
    try {
      await apiRequest(`${endpoint}/reviews`, { method: "POST", body: JSON.stringify({ ...review, website: event.currentTarget.elements.website?.value || "" }) });
      setReview({ authorName: "", authorEmail: "", rating: 5, title: "", content: "" });
      setNotice("Your review has been received and will appear after moderation.");
      await refresh();
    } catch (requestError) { setError(requestError.message || "Unable to submit your review."); }
    finally { setBusy(false); }
  }

  async function submitReport(target, reason) {
    const [kind, id] = target.split(":");
    await apiRequest(`/feedback/${kind}/${encodeURIComponent(id)}/report`, {
      method: "POST", body: JSON.stringify({ reason }),
    });
    setReportTarget(null);
  }

  const commentCount = feedback.comments.reduce((count, item) => count + 1 + (item.replies?.length || 0), 0);
  if (!targetId) return null;

  return <section className="nh-listing-feedback" aria-labelledby="nh-feedback-heading">
    <div className="nh-feedback-heading">
      <div><span className="nh-feedback-kicker">COMMUNITY FEEDBACK</span><h2 id="nh-feedback-heading">Comments &amp; reviews</h2><p>Questions, owner responses and visitor feedback about this listing.</p></div>
      <div className="nh-feedback-rating-summary">
        <strong>{feedback.summary.averageRating ?? "—"}</strong>
        <Stars value={Math.round(feedback.summary.averageRating || 0)} />
        <small>{feedback.summary.reviewCount} {feedback.summary.reviewCount === 1 ? "review" : "reviews"}</small>
      </div>
    </div>
    <div className="nh-feedback-tabs" role="tablist" aria-label="Feedback type">
      <button type="button" role="tab" aria-selected={tab === "discussion"} className={tab === "discussion" ? "active" : ""} onClick={() => setTab("discussion")}>Discussion ({commentCount})</button>
      <button type="button" role="tab" aria-selected={tab === "reviews"} className={tab === "reviews" ? "active" : ""} onClick={() => setTab("reviews")}>Reviews ({feedback.summary.reviewCount})</button>
    </div>

    {notice && <p className="nh-feedback-notice" role="status">{notice}</p>}
    {error && <p className="nh-feedback-error" role="alert">{error}</p>}
    {loading ? <p className="nh-feedback-empty" role="status">Loading feedback…</p> : tab === "discussion" ? <>
      <form className="nh-feedback-form" onSubmit={submitComment}><input className="nh-feedback-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div className="nh-feedback-form-title"><h3>{replyTo ? "Reply to comment" : "Join the discussion"}</h3>{replyTo && <button type="button" onClick={() => setReplyTo(null)}>Cancel reply</button>}</div>
        <div className="nh-feedback-form-grid">
          <label>Your name<input required minLength={2} maxLength={60} value={comment.authorName} onChange={(event) => setComment({ ...comment, authorName: event.target.value })} placeholder="Display name" /></label>
          <label>Email <span>(optional, not displayed)</span><input type="email" maxLength={254} value={comment.authorEmail} onChange={(event) => setComment({ ...comment, authorEmail: event.target.value })} placeholder="you@example.com" /></label>
        </div>
        <label className="nh-feedback-full-label">Comment<textarea required minLength={5} maxLength={1500} rows={4} value={comment.content} onChange={(event) => setComment({ ...comment, content: event.target.value })} placeholder={replyTo ? "Write your reply…" : "Ask a question or share relevant feedback…"} /></label>
        <div className="nh-feedback-form-foot"><small>Guest comments are allowed. Comments appear after moderation.</small><button type="submit" disabled={busy}>{busy ? "Submitting…" : replyTo ? "Submit reply" : "Post comment"}</button></div>
      </form>
      <div className="nh-feedback-list">
        {feedback.comments.length ? feedback.comments.map((item) => <article className="nh-feedback-comment" key={item.id}>
          <div className="nh-feedback-comment-head"><div><strong>{item.authorName}</strong>{item.isOwnerReply && <span className="nh-owner-label">Listing owner</span>}<time>{new Date(item.createdAt).toLocaleDateString()}</time></div><button type="button" className="nh-feedback-report-link" onClick={() => setReportTarget(`comments:${item.id}`)}>Report</button></div>
          <p>{item.content}</p>
          <div className="nh-feedback-actions"><button type="button" className="nh-feedback-reply-link" onClick={() => { setReplyTo(item.id); document.querySelector(".nh-feedback-form")?.scrollIntoView({ behavior: "smooth", block: "center" }); }}>Reply</button><button type="button" className="nh-feedback-reply-link" onClick={() => { setOwnerReplyTo(ownerReplyTo === item.id ? null : item.id); setOwnerReplyContent(""); }}>Owner response</button></div>
          {ownerReplyTo === item.id && <form className="nh-feedback-report" onSubmit={submitOwnerReply}><label>Official response<textarea required minLength={5} maxLength={1500} rows={3} value={ownerReplyContent} onChange={(event) => setOwnerReplyContent(event.target.value)} placeholder="Reply as the listing or agency owner…" /></label><small>Only the listing owner can submit this response. Sign in with the owner account.</small><div><button type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit response"}</button><button type="button" className="nh-feedback-quiet" onClick={() => setOwnerReplyTo(null)}>Cancel</button></div></form>}
          {(item.replies || []).map((reply) => <div className="nh-feedback-reply" key={reply.id}>
            <div className="nh-feedback-comment-head"><div><strong>{reply.authorName}</strong>{reply.isOwnerReply && <span className="nh-owner-label">Listing owner</span>}<time>{new Date(reply.createdAt).toLocaleDateString()}</time></div><button type="button" className="nh-feedback-report-link" onClick={() => setReportTarget(`comments:${reply.id}`)}>Report</button></div>
            <p>{reply.content}</p>
            {reportTarget === `comments:${reply.id}` && <ReportForm target={reportTarget} onCancel={() => setReportTarget(null)} onSubmit={submitReport} />}
          </div>)}
          {reportTarget === `comments:${item.id}` && <ReportForm target={reportTarget} onCancel={() => setReportTarget(null)} onSubmit={submitReport} />}
        </article>) : <p className="nh-feedback-empty">No comments yet. Start the conversation.</p>}
      </div>
      <p className="nh-feedback-owner-note">Listing owner? <Link href="/signin">Sign in</Link> to respond officially to comments.</p>
    </> : <>
      <form className="nh-feedback-form" onSubmit={submitReview}><input className="nh-feedback-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <h3>Write a review</h3>
        <label className="nh-feedback-full-label">Your rating<Stars value={review.rating} interactive onChange={(rating) => setReview({ ...review, rating })} /></label>
        <div className="nh-feedback-form-grid">
          <label>Your name<input required minLength={2} maxLength={60} value={review.authorName} onChange={(event) => setReview({ ...review, authorName: event.target.value })} placeholder="Display name" /></label>
          <label>Email <span>(optional, not displayed)</span><input type="email" maxLength={254} value={review.authorEmail} onChange={(event) => setReview({ ...review, authorEmail: event.target.value })} placeholder="you@example.com" /></label>
        </div>
        <label className="nh-feedback-full-label">Review title <span>(optional)</span><input maxLength={100} value={review.title} onChange={(event) => setReview({ ...review, title: event.target.value })} placeholder="Summarise your experience" /></label>
        <label className="nh-feedback-full-label">Your review<textarea required minLength={10} maxLength={1500} rows={4} value={review.content} onChange={(event) => setReview({ ...review, content: event.target.value })} placeholder="Share useful, respectful feedback…" /></label>
        <div className="nh-feedback-form-foot"><small>One review per connection per day. Reviews appear after moderation.</small><button type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit review"}</button></div>
      </form>
      <div className="nh-feedback-list">
        {feedback.reviews.length ? feedback.reviews.map((item) => <article className="nh-feedback-review" key={item.id}>
          <div className="nh-feedback-comment-head"><div><strong>{item.authorName}</strong><time>{new Date(item.createdAt).toLocaleDateString()}</time></div><button type="button" className="nh-feedback-report-link" onClick={() => setReportTarget(`reviews:${item.id}`)}>Report</button></div>
          <Stars value={item.rating} />
          {item.title && <h4>{item.title}</h4>}<p>{item.content}</p>
          {reportTarget === `reviews:${item.id}` && <ReportForm target={reportTarget} onCancel={() => setReportTarget(null)} onSubmit={submitReport} />}
        </article>) : <p className="nh-feedback-empty">No reviews yet. Be the first to share a review.</p>}
      </div>
    </>}
  </section>;
}
