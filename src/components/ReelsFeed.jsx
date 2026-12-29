"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heart, MapPin, Play, Share2, Volume2, VolumeX } from "lucide-react";
import { apiRequest } from "@/lib/api";

function formatViews(value) {
  const count = Number(value || 0);
  if (count >= 1000000) return (count / 1000000).toFixed(1).replace(/\\.0$/, "") + "M views";
  if (count >= 1000) return (count / 1000).toFixed(1).replace(/\\.0$/, "") + "K views";
  return count.toLocaleString() + (count === 1 ? " view" : " views");
}

function Reel({ video, muted, onView }) {
  const videoRef = useRef(null);
  const sentView = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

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
    }, { threshold: [0, 0.5, 0.75] });
    observer.observe(element);
    return () => observer.disconnect();
  }, [video.id, onView]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted]);

  const profileHref = video.listingType === "AGENCY" && video.agency?.slug
    ? "/agency/" + video.agency.slug
    : "/escort/" + video.slug;

  const share = async () => {
    const url = window.location.origin + profileHref;
    try {
      if (navigator.share) await navigator.share({ title: video.name, url });
      else if (navigator.clipboard) await navigator.clipboard.writeText(url);
    } catch (_) {}
  };

  return (
    <article className="reel-card">
      <div className="reel-video-wrap">
        <video
          ref={videoRef}
          className="reel-media"
          src={video.url}
          muted={muted}
          loop
          playsInline
          preload="metadata"
          controls
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
        />
        {failed && <span className="reel-play-prompt">Video unavailable</span>}
        {!playing && !failed && <span className="reel-play-prompt"><Play size={20} /> Scroll into view or tap play</span>}
      </div>
      <div className="reel-caption">
        <Link href={profileHref} className="reel-creator"><strong>{video.name}</strong></Link>
        <span className="reel-location"><MapPin size={13} /> {video.area}, {video.county}</span>
        <span className="reel-view-count" aria-label={formatViews(video.viewCount)}>{formatViews(video.viewCount)}</span>
      </div>
      <div className="reel-actions">
        <button type="button" onClick={share} aria-label="Share video"><Share2 size={22} /><small>Share</small></button>
        <button type="button" onClick={() => videoRef.current?.play().catch(() => {})} aria-label="Play video"><Play size={22} /><small>Play</small></button>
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
    <main className="reels-page">
      <div className="reels-heading">
        <div>
          <span className="eyebrow">NAIROBIHUB VIDEOS</span>
          <h1>Videos</h1>
          <p>Latest videos from active independent models and subscribed agencies across Kenya.</p>
        </div>
        <button type="button" className="reel-sound-toggle" onClick={() => setMuted(value => !value)}>
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />} {muted ? "Muted" : "Sound on"}
        </button>
      </div>
      {loading ? <div className="empty-state">Loading videos…</div> : error && videos.length === 0 ? <div className="empty-state" role="alert">{error}</div> : videos.length === 0 ? (
        <div className="empty-state"><h2>No videos available yet</h2><p>Approved videos from active subscriptions will appear here.</p></div>
      ) : (
        <>
          <section className="reels-feed" aria-label="Videos feed">
            {videos.map(video => <Reel key={video.id} video={video} muted={muted} onView={countView} />)}
          </section>
          {error && <p role="alert">{error}</p>}
          {hasNextPage && <button type="button" className="reels-load-more" disabled={loadingMore} onClick={loadMore}>{loadingMore ? "Loading…" : "Load more videos"}</button>}
        </>
      )}
    </main>
  );
}
