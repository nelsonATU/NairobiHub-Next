"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

export default function FeedbackModerationPage() {
  const router = useRouter();
  const [items, setItems] = useState({ comments: [], reviews: [], reports: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const result = await apiRequest("/feedback/admin/pending");
    setItems({ comments: result.comments || [], reviews: result.reviews || [], reports: result.reports || [] });
  }

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await apiRequest("/auth/me");
        if (session.user?.role !== "SUPER_ADMIN") { router.replace("/"); return; }
        const result = await apiRequest("/feedback/admin/pending");
        if (active) setItems({ comments: result.comments || [], reviews: result.reviews || [], reports: result.reports || [] });
      } catch (error) {
        if (active) { setMessage(error.message || "Unable to load feedback moderation."); if (/auth|session/i.test(error.message || "")) router.replace("/signin"); }
      } finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [router]);

  async function moderate(kind, id, status) {
    setSaving(id); setMessage("");
    try {
      await apiRequest(`/feedback/admin/${kind}/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
      await load();
      setMessage(`Updated feedback status to ${status.toLowerCase()}.`);
    } catch (error) { setMessage(error.message || "Unable to update this item."); }
    finally { setSaving(""); }
  }

  // Published feedback is managed by super admins; removal is permanent.
  async function deleteFeedback(kind, id) {
    if (!window.confirm("Permanently delete this feedback? This cannot be undone.")) return;
    setSaving(id); setMessage("");
    try {
      await apiRequest(`/feedback/admin/${kind}/${encodeURIComponent(id)}`, { method: "DELETE" });
      await load();
      setMessage("Feedback deleted.");
    } catch (error) { setMessage(error.message || "Unable to delete this feedback."); }
    finally { setSaving(""); }
  }

  async function resolveReport(id, status) {
    setSaving(id); setMessage("");
    try {
      await apiRequest(`/feedback/admin/reports/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
      await load();
      setMessage("Report updated.");
    } catch (error) { setMessage(error.message || "Unable to update this report."); }
    finally { setSaving(""); }
  }

  if (loading) return <main className="page-content"><p role="status">Loading feedback queue…</p></main>;

  return <main className="page-content nh-feedback-admin">
    <p><a href="/admin/users">User management</a> · <a href="/admin/subscription-plans">Subscription plans</a></p>
    <div className="eyebrow">PLATFORM ADMINISTRATION</div>
    <h1>Comments &amp; reviews moderation</h1>
    <p className="lead">Manage published comments, reviews and visitor reports. New feedback appears immediately; super admins can remove inappropriate content.</p>
    {message && <p className="nh-feedback-notice" role="status">{message}</p>}

    <section>
      <div className="section-heading"><h2>Published comments ({items.comments.length})</h2></div>
      {items.comments.length ? items.comments.map((item) => <article className="nh-feedback-admin-item" key={item.id}>
        <div className="nh-feedback-admin-meta"><strong>{item.authorName}</strong><span>{item.listing?.name || item.agency?.name || "Listing"}</span><time>{new Date(item.createdAt).toLocaleString()}</time></div>
        <p>{item.content}</p>
        <small>{item._count?.reports || 0} report(s) · {item.isOwnerReply ? "Owner response" : "Guest comment"}</small>
        <div><button disabled={saving === item.id} onClick={() => moderate("comments", item.id, "APPROVED")}>Approve</button><button className="nh-admin-secondary" disabled={saving === item.id} onClick={() => moderate("comments", item.id, "HIDDEN")}>Hide</button><button className="nh-admin-danger" disabled={saving === item.id} onClick={() => deleteFeedback("comments", item.id)}>Delete</button></div>
      </article>) : <p className="nh-feedback-empty">No comments have been posted yet.</p>}
    </section>

    <section>
      <div className="section-heading"><h2>Published reviews ({items.reviews.length})</h2></div>
      {items.reviews.length ? items.reviews.map((item) => <article className="nh-feedback-admin-item" key={item.id}>
        <div className="nh-feedback-admin-meta"><strong>{item.authorName}</strong><span>{item.listing?.name || item.agency?.name || "Listing"}</span><time>{new Date(item.createdAt).toLocaleString()}</time></div>
        <div className="nh-feedback-admin-stars">{"★".repeat(item.rating)}{"☆".repeat(5 - item.rating)} · {item.rating}/5</div>
        {item.title && <h3>{item.title}</h3>}<p>{item.content}</p><small>{item._count?.reports || 0} report(s)</small>
        <div><button disabled={saving === item.id} onClick={() => moderate("reviews", item.id, "APPROVED")}>Approve</button><button className="nh-admin-secondary" disabled={saving === item.id} onClick={() => moderate("reviews", item.id, "HIDDEN")}>Hide</button><button className="nh-admin-danger" disabled={saving === item.id} onClick={() => deleteFeedback("reviews", item.id)}>Delete</button></div>
      </article>) : <p className="nh-feedback-empty">No reviews have been posted yet.</p>}
    </section>

    <section>
      <div className="section-heading"><h2>Open reports ({items.reports.length})</h2></div>
      {items.reports.length ? items.reports.map((item) => <article className="nh-feedback-admin-item" key={item.id}>
        <div className="nh-feedback-admin-meta"><strong>Reported {item.comment ? "comment" : "review"}</strong><time>{new Date(item.createdAt).toLocaleString()}</time></div>
        <p>{item.reason}</p>
        <blockquote>{item.comment?.content || item.review?.content || "Content unavailable"}</blockquote>
        <div><button disabled={saving === item.id} onClick={() => resolveReport(item.id, "REVIEWED")}>Mark reviewed</button><button className="nh-admin-secondary" disabled={saving === item.id} onClick={() => resolveReport(item.id, "DISMISSED")}>Dismiss report</button></div>
      </article>) : <p className="nh-feedback-empty">No open reports.</p>}
    </section>
  </main>;
}
