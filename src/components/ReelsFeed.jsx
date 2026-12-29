"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Eye, Play } from "lucide-react";
import { apiRequest } from "@/lib/api";

function formatViews(value) {
  const count = Number(value || 0);
  if (count >= 1000000) return (count / 1000000).toFixed(1).replace(/\\.0$/, "") + "M";
  if (count >= 1000) return (count / 1000).toFixed(1).replace(/\\.0$/, "") + "K";
  return count.toLocaleString();
}

function formatPostedTime(value) {
  if (!value) return "";
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "";
  const elapsed = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(elapsed / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return minutes + " " + (minutes === 1 ? "minute" : "minutes") + " ago";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + " " + (hours === 1 ? "hour" : "hours") + " ago";
  const days = Math.floor(hours / 24);
  if (days < 7) return days + " " + (days === 1 ? "day" : "days") + " ago";
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return weeks + " " + (weeks === 1 ? "week" : "weeks") + " ago";
  const months = Math.floor(days / 30);
  if (months < 12) return months + " " + (months === 1 ? "month" : "months") + " ago";
  const years = Math.floor(days / 365);
  return years + " " + (years === 1 ? "year" : "years") + " ago";
}

function VideoCard({ video, onView }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const isAgency = Boolean(video.agency);
  const creatorName = isAgency ? video.agency.name : video.name;
  const profileHref = isAgency && video.agency.slug
    ? "/agency/" + video.agency.slug
    : "/escort/" + video.slug;


  return (
    <article className="nh-video-card">
      <div className="nh-video-card-media">
        <video
          ref={videoRef}
          src={video.url}
          loop
          playsInline
          preload="metadata"
          controls
          onPlay={() => { setPlaying(true); onView(video.id); }}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          aria-label={"Video by " + creatorName}
        />
        {failed && <span className="nh-video-unavailable">Video unavailable</span>}
        {!playing && !failed && <span className="nh-video-play-hint"><Play size={17} /> Play video</span>}
      </div>
      <div className="nh-video-card-details">
        <Link href={profileHref} className="nh-video-profile">
          <span className="nh-video-avatar">
            {video.profileImage
              ? <img src={video.profileImage} alt="" loading="lazy" />
              : <span>{(creatorName || "N").trim().charAt(0).toUpperCase()}</span>}
          </span>
          <span className="nh-video-profile-copy">
            <strong>{creatorName}</strong>
          </span>
        </Link>
        <div className="nh-video-card-meta">
          <span className="nh-video-views" title={Number(video.viewCount || 0).toLocaleString() + " views"}>
            <Eye size={16} /> {formatViews(video.viewCount)} views
          </span>
          {formatPostedTime(video.createdAt) && <time className="nh-video-posted-time" dateTime={video.createdAt}>{formatPostedTime(video.createdAt)}</time>}
        </div>
      </div>
    </article>
  );
}

export default function ReelsFeed() {
  const [videos, setVideos] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingPage, setLoadingPage] = useState(false);
  const [error, setError] = useState("");
  const counted = useRef(new Set());

  const loadPage = useCallback(async (nextPage) => {
    const result = await apiRequest("/listings/videos?page=" + nextPage + "&limit=15");
    const rows = Array.isArray(result?.videos) ? result.videos : [];
    const pagination = result?.pagination || {};
    setVideos(rows);
    setPage(Number(pagination.page) || nextPage);
    setTotalPages(Math.max(1, Number(pagination.totalPages) || 1));
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/listings/videos?page=1&limit=15")
      .then(result => {
        if (!active) return;
        setVideos(Array.isArray(result?.videos) ? result.videos : []);
        setPage(Number(result?.pagination?.page) || 1);
        setTotalPages(Math.max(1, Number(result?.pagination?.totalPages) || 1));
      })
      .catch(err => { if (active) setError(err.message || "Could not load videos."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const countView = useCallback((mediaId) => {
    if (counted.current.has(mediaId)) return;
    counted.current.add(mediaId);
    apiRequest("/listings/videos/" + encodeURIComponent(mediaId) + "/view", { method: "POST" })
      .then(result => {
        if (typeof result?.viewCount === "number") {
          setVideos(current => current.map(item => item.id === mediaId ? { ...item, viewCount: result.viewCount } : item));
        }
      })
      .catch(() => { counted.current.delete(mediaId); });
  }, []);

  const pageItems = (() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
    const pages = new Set([1, totalPages, page - 1, page, page + 1]);
    if (page <= 3) [2, 3, 4].forEach(value => pages.add(value));
    if (page >= totalPages - 2) [totalPages - 3, totalPages - 2, totalPages - 1].forEach(value => pages.add(value));
    const sorted = [...pages].filter(value => value >= 1 && value <= totalPages).sort((a, b) => a - b);
    return sorted.reduce((items, value, index) => {
      if (index && value - sorted[index - 1] > 1) items.push("ellipsis-" + value);
      items.push(value);
      return items;
    }, []);
  })();

  const changePage = async (nextPage) => {
    if (loadingPage || nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    setLoadingPage(true);
    setError("");
    try {
      await loadPage(nextPage);
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message || "Could not load videos.");
    } finally {
      setLoadingPage(false);
    }
  };

  return (
    <main className="nh-videos-page">
      <header className="nh-videos-header">
        <div>
          <span className="eyebrow">NAIROBIHUB VIDEOS</span>
          <h1>Videos</h1>
          <p>Watch videos from active models and subscribed agencies across Kenya.</p>
        </div>
      </header>
      {loading ? <div className="empty-state">Loading videos…</div>
        : error && videos.length === 0 ? <div className="empty-state" role="alert">{error}</div>
        : videos.length === 0 ? (
          <div className="empty-state"><h2>No videos available yet</h2><p>Approved videos from active subscriptions will appear here.</p></div>
        ) : (
          <>
            <section className="nh-videos-grid" aria-label="Videos" aria-busy={loadingPage}>
              {videos.map(video => <VideoCard key={video.id} video={video} onView={countView} />)}
            </section>
            {error && <p role="alert">{error}</p>}
            {totalPages > 1 && (
              <nav className="nh-videos-pagination" aria-label="Video pages">
                <button type="button" className="nh-video-page-prev" disabled={loadingPage || page <= 1} onClick={() => changePage(page - 1)}>Previous</button>
                {pageItems.map(item => typeof item === "number" ? (
                  <button
                    key={item}
                    type="button"
                    className={item === page ? "is-active" : ""}
                    aria-current={item === page ? "page" : undefined}
                    aria-label={"Go to page " + item}
                    disabled={loadingPage || item === page}
                    onClick={() => changePage(item)}
                  >{item}</button>
                ) : <span className="nh-video-page-ellipsis" key={item}>…</span>)}
                <button type="button" className="nh-video-page-next" disabled={loadingPage || page >= totalPages} onClick={() => changePage(page + 1)}>
                  {loadingPage ? "Loading…" : "Next"}
                </button>
              </nav>
            )}
          </>
        )}
    </main>
  );
}
