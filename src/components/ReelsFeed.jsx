"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heart, MessageCircle, Share2, Volume2, VolumeX, MapPin } from "lucide-react";

const DEMO_VIDEO_URLS = [
  "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
];

function ReelVideo({ src, poster, muted }) {
  const videoRef = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.6),
      { threshold: [0, 0.6, 1] }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (inView) {
      const playPromise = video.play();
      if (playPromise?.catch) playPromise.catch(() => {});
    } else {
      video.pause();
    }
  }, [inView]);

  return (
    <video
      ref={videoRef}
      className="reel-media"
      src={src}
      poster={poster}
      muted={muted}
      loop
      playsInline
      preload="none"
      controls={false}
    />
  );
}

export default function ReelsFeed({ profiles = [] }) {
  const [liked, setLiked] = useState({});
  const [muted, setMuted] = useState(true);

  const sourceProfiles = profiles.length ? profiles : [{
    id: "demo-creator",
    name: "NairobiHub Creator",
    area: "Nairobi",
    county: "Kenya",
    image: "",
  }];

  // Twenty clearly marked demo reel entries for layout and playback testing.
  const demoReels = Array.from({ length: 20 }, (_, index) => {
    const profile = sourceProfiles[index % sourceProfiles.length];
    return {
      id: `demo-reel-${index + 1}`,
      profileId: profile.id,
      name: profile.name || `Creator ${index + 1}`,
      area: profile.area || "Nairobi",
      county: profile.county || "Kenya",
      image: profile.image || "",
      videoUrl: DEMO_VIDEO_URLS[index % DEMO_VIDEO_URLS.length],
    };
  });

  const shareReel = async (reel) => {
    const url = `${window.location.origin}/escort/${reel.profileId}`;
    try {
      if (navigator.share) await navigator.share({ title: reel.name, url });
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        window.alert("Profile link copied.");
      }
    } catch (_) {}
  };

  return (
    <main className="reels-page">
      <div className="reels-heading">
        <div>
          <span className="eyebrow">NAIROBIHUB REELS</span>
          <h1>Reels</h1>
          <p>Short videos from profiles across Kenya.</p>
        </div>
        <div className="reels-tabs"><span className="active">For you</span><span>Latest</span></div>
      </div>

      <section className="reels-feed" aria-label="Reels feed">
        {demoReels.map((reel, index) => (
          <article className="reel-card" key={reel.id}>
            <ReelVideo src={reel.videoUrl} poster={reel.image || undefined} muted={muted} />
            <div className="reel-shade" />
            <div className="reel-caption">
              <Link href={`/escort/${reel.profileId}`} className="reel-creator" aria-label={`View ${reel.name} profile`}>
                <span className="reel-avatar">
                  {reel.image ? <img src={reel.image} alt="" /> : <span className="reel-avatar-fallback">{reel.name.charAt(0)}</span>}
                </span>
                <strong>{reel.name}</strong>
              </Link>
              <span className="reel-location"><MapPin size={13} /> {reel.area}, {reel.county}</span>
            </div>

            <div className="reel-actions">
              <button
                type="button"
                className={liked[reel.id] ? "is-liked" : ""}
                aria-label={liked[reel.id] ? "Unlike reel" : "Like reel"}
                onClick={() => setLiked((current) => ({ ...current, [reel.id]: !current[reel.id] }))}
              >
                <Heart size={27} fill={liked[reel.id] ? "currentColor" : "none"} />
                <small>{liked[reel.id] ? "Liked" : "Like"}</small>
              </button>
              <Link href={`/escort/${reel.profileId}`} aria-label="Open profile and media">
                <MessageCircle size={26} /><small>Profile</small>
              </Link>
              <button type="button" aria-label="Share reel" onClick={() => shareReel(reel)}>
                <Share2 size={25} /><small>Share</small>
              </button>
              <button type="button" aria-label={muted ? "Unmute videos" : "Mute videos"} onClick={() => setMuted((value) => !value)}>
                {muted ? <VolumeX size={24} /> : <Volume2 size={24} />}<small>{muted ? "Muted" : "Sound"}</small>
              </button>
            </div>
            <span className="reel-demo-tag">DEMO {index + 1}/20</span>
          </article>
        ))}
      </section>
      <p className="reels-note">Demo videos are for layout testing only and will be replaced by uploaded profile reels.</p>
    </main>
  );
}
