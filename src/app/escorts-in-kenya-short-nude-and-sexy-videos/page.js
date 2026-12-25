"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

export default function VideosDirectory() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/listings/videos")
      .then(result => {
        if (active) setVideos(Array.isArray(result) ? result : []);
      })
      .catch(err => {
        if (active) setError(err.message || "Could not load videos. Please try again.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return <main className="page-content">
    <div className="eyebrow">NAIROBIHUB VIDEOS</div>
    <h1>Escort videos in Kenya</h1>
    <p className="lead">Videos from approved profiles with active subscriptions.</p>
    {loading ? <div className="empty-state">Loading videos…</div> : error ? <div className="empty-state" role="alert">{error}</div> : videos.length === 0 ? (
      <div className="empty-state"><h2>No videos available yet</h2><p>Videos uploaded by approved advertisers with active subscriptions will appear here.</p></div>
    ) : <div className="nh-video-directory-grid">
      {videos.map(video => <article className="nh-video-directory-card" key={video.id}>
        <video src={video.url} controls playsInline preload="metadata" />
        <div className="nh-video-directory-info">
          <Link href={"/author/" + video.slug}><strong>{video.name}</strong></Link>
          <span>{[video.area, video.county].filter(Boolean).join(", ")}</span>
        </div>
      </article>)}
    </div>}
  </main>;
}
