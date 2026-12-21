"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, MessageCircle, Share2, Volume2, VolumeX, Play, MapPin, UserRound } from "lucide-react";

export default function ReelsFeed({ profiles = [] }) {
  const reels = useMemo(
    () => profiles.filter((profile) => Number(profile.videoCount) > 0),
    [profiles]
  );
  const [liked, setLiked] = useState({});
  const [muted, setMuted] = useState(true);

  const shareProfile = async (profile) => {
    const url = `${window.location.origin}/escort/${profile.id}`;
    try {
      if (navigator.share) await navigator.share({ title: profile.name, url });
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        window.alert("Profile link copied.");
      }
    } catch (_) {}
  };

  if (!reels.length) {
    return <div className="reels-empty">No reels have been published yet.</div>;
  }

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
        {reels.map((profile) => (
          <article className="reel-card" key={profile.id}>
            {profile.videoUrl ? (
              <video
                className="reel-media"
                src={profile.videoUrl}
                poster={profile.image}
                autoPlay
                loop
                playsInline
                muted={muted}
                controls={false}
              />
            ) : (
              <div className="reel-poster" style={{ backgroundImage: `url("${profile.image}")` }}>
                <div className="reel-preview-state"><Play size={25} fill="currentColor" /><span>Video preview</span></div>
              </div>
            )}

            <div className="reel-shade" />
            <div className="reel-caption">
              <Link href={`/escort/${profile.id}`} className="reel-creator">
                <span className="reel-avatar"><img src={profile.image} alt="" /></span>
                <strong>{profile.name}</strong>
                <span className="reel-view-profile">View profile</span>
              </Link>
              <p>{profile.description}</p>
              <span className="reel-location"><MapPin size={13} /> {profile.area}, {profile.county}</span>
            </div>

            <div className="reel-actions">
              <button
                type="button"
                className={liked[profile.id] ? "is-liked" : ""}
                aria-label={liked[profile.id] ? "Unlike reel" : "Like reel"}
                onClick={() => setLiked((current) => ({ ...current, [profile.id]: !current[profile.id] }))}
              >
                <Heart size={27} fill={liked[profile.id] ? "currentColor" : "none"} />
                <small>{liked[profile.id] ? "Liked" : "Like"}</small>
              </button>
              <Link href={`/escort/${profile.id}`} aria-label="Open profile and media">
                <MessageCircle size={26} /><small>Profile</small>
              </Link>
              <button type="button" aria-label="Share profile" onClick={() => shareProfile(profile)}>
                <Share2 size={25} /><small>Share</small>
              </button>
              {profile.videoUrl && (
                <button type="button" aria-label={muted ? "Unmute videos" : "Mute videos"} onClick={() => setMuted((value) => !value)}>
                  {muted ? <VolumeX size={24} /> : <Volume2 size={24} />}<small>{muted ? "Muted" : "Sound"}</small>
                </button>
              )}
            </div>
          </article>
        ))}
      </section>
      <p className="reels-note">Reel playback will appear here when video files are added to a profile.</p>
    </main>
  );
}
