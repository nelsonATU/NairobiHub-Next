"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heart, MessageCircle, Share2, Volume2, VolumeX, MapPin, Play } from "lucide-react";

// Public H.264/MP4 test clips. The previous Google GTV sample bucket is no longer
// reliable, so use maintained/documented sample media hosts for this demo feed.
const DEMO_VIDEO_URLS = [
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4",
  "https://www.w3schools.com/html/mov_bbb.mp4",
  "https://test-videos.co.uk/vids/sintel/mp4/h264/720/Sintel_720_10s_2MB.mp4",
  "https://media.w3.org/2010/05/sintel/trailer.mp4",
];

function ReelVideo({ src, poster, muted }) {
  const videoRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.35),
      { threshold: [0, 0.35, 0.6, 1] }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
    if (inView && !failed) {
      const playPromise = video.play();
      if (playPromise?.then) {
        playPromise.then(() => setPlaying(true)).catch(() => setPlaying(false));
      }
    } else {
      video.pause();
      setPlaying(false);
    }
  }, [inView, muted, failed]);

  const playOnTap = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.muted = muted;
      await video.play();
      setFailed(false);
      setPlaying(true);
    } catch (_) {
      setPlaying(false);
    }
  };

  return (
    <div className="reel-video-wrap">
      <video
        ref={videoRef}
        className="reel-media"
        src={src}
        poster={poster}
        muted={muted}
        autoPlay
        loop
        playsInline
        webkit-playsinline="true"
        preload="metadata"
        controls={false}
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => { setFailed(true); setPlaying(false); }}
      />
      {failed ? (
        <button type="button" className="reel-play-prompt" onClick={() => {
          setFailed(false);
          const video = videoRef.current;
          if (video) { video.load(); }
        }}>
          <Play size={22} />
          <span>Video unavailable — retry</span>
        </button>
      ) : !playing ? (
        <button type="button" className="reel-play-prompt" onClick={playOnTap}>
          <Play size={22} />
          <span>Tap to play</span>
        </button>
      ) : null}
    </div>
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
