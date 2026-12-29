"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Eye, MapPin, Play, Volume2, VolumeX } from "lucide-react";
import { apiRequest } from "@/lib/api";

function formatViews(value) {
  const count = Number(value || 0);
  if (count >= 1000000) return (count / 1000000).toFixed(1).replace(/\\.0$/, "") + "M";
  if (count >= 1000) return (count / 1000).toFixed(1).replace(/\\.0$/, "") + "K";
  return count.toLocaleString();
}

function VideoCard({ video, muted, onView }) {
  const videoRef = useRef(null);
  const sentView = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const isAgency = Boolean(video.agency);
  const creatorName = isAgency ? video.agency.name : video.name;
  const profileHref = isAgency && video.agency.slug
    ? "/agency/" + video.agency.slug
    : "/escort/" + video.slug;

  useEffect(() => {
    const element = videoRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        if (!sentView.current) {
          sentView.current = true;
          onView(video.id);
        }
        element.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      } else {
        element.pause();
        setPlaying(false);
      }
    }, { threshold: [0, 0.5] });
    observer.observe(element);
    return () => observer.disconnect();
  }, [video.id, onView]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  return (
    <article className="nh-video-card">
      <div className="nh-video-card-media">
        <video
          ref={videoRef}
          src={video.url}
          muted={muted}
          loop
          playsInline
          preload="metadata"
          controls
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
            <small>{isAgency ? "Agency profile" : "Model profile"}</small>
          </span>
        </Link>
        <span className="nh-video-views" title={Number(video.viewCount || 0).toLocaleString() + " views"}>
          <Eye size={16} /> {formatViews(video.viewCount)} views
        </span>
        <span className="nh-video-location"><MapPin size={13} /> {[video.area, video.county].filter(Boolean).join(", ")}</span>
      </div>
    </article>
  );
}

export default function ReelsFeed() {
  const [videos, setVideos] = useState([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(true);
  const counted = useRef(new Set());

  const loadPage = useCallback(async (nextPage) => {
    const result = await apiRequest("/listings/videos?page=" + nextPage + "&limit=12");
    const rows = Array.isArray(result?.videos) ? result.videos : [];
    setVideos(current => nextPage === 1 ? rows : [...current, ...rows.filter(item => !current.some(existing => existing.id === item.id))]);
    setPage(nextPage);
    setHasNextPage(Boolean(result?.pagination?.hasNextPage));
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/listings/videos?page=1&limit=12")
      .then(result => {
        if (!active) return;
        setVideos(Array.isArray(result?.videos) ? result.videos : []);
        setHasNextPage(Boolean(result?.pagination?.hasNextPage));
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

  const loadMore = async () => {
    if (loadingMore || !hasNextPage) return;
    setLoadingMore(true);
    setError("");
    try { await loadPage(page + 1); }
    catch (err) { setError(err.message || "Could not load more videos."); }
    finally { setLoadingMore(false); }
  };

  return (
    <main className="nh-videos-page">
      <header className="nh-videos-header">
        <div>
          <span className="eyebrow">NAIROBIHUB VIDEOS</span>
          <h1>Videos</h1>
          <p>Watch videos from active models and subscribed agencies across Kenya.</p>
        </div>
        <button type="button" className="nh-video-sound-toggle" onClick={() => setMuted(value => !value)}>
          {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          {muted ? "Muted" : "Sound on"}
        </button>
      </header>
      {loading ? <div className="empty-state">Loading videos…</div>
        : error && videos.length === 0 ? <div className="empty-state" role="alert">{error}</div>
        : videos.length === 0 ? (
          <div className="empty-state"><h2>No videos available yet</h2><p>Approved videos from active subscriptions will appear here.</p></div>
        ) : (
          <>
            <section className="nh-videos-grid" aria-label="Videos">
              {videos.map(video => <VideoCard key={video.id} video={video} muted={muted} onView={countView} />)}
            </section>
            {error && <p role="alert">{error}</p>}
            {hasNextPage && <button type="button" className="nh-videos-load-more" disabled={loadingMore} onClick={loadMore}>{loadingMore ? "Loading…" : "Load more videos"}</button>}
          </>
        )}
    </main>
  );
}
