"use client";

import {useEffect, useState} from "react";

const tabs = ["Profile", "Videos", "Images", "Fun Club"];

function DetailRow({label, value}) {
  return <div className="nh-detail-row"><strong>{label}</strong><span>{value || "Not provided"}</span></div>;
}

function TagSection({title, items, emptyText}) {
  const values = Array.isArray(items) ? items.filter(Boolean) : typeof items === "string" ? items.split(/[,•]/).map(value => value.trim()).filter(Boolean) : [];
  return <div className="nh-detail-tag-section"><h3>{title}</h3>{values.length ? <div className="nh-detail-tags">{values.map((item, index) => <span key={index}>{item}</span>)}</div> : <p className="nh-detail-empty">{emptyText || "Not provided"}</p>}</div>;
}

export default function ProfileDetailTabs({profile, photos = [], videos = [], hideDisclaimer = false}) {
  const [active, setActive] = useState("Profile");
  const [selectedVideo, setSelectedVideo] = useState(null);
  useEffect(() => {
    if (!selectedVideo) return;
    const closeOnEscape = event => { if (event.key === "Escape") setSelectedVideo(null); };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", closeOnEscape); document.body.style.overflow = ""; };
  }, [selectedVideo]);
  const rating = profile.rating || profile.ratings;
  const ratingText = typeof rating === "object" && rating !== null ? [rating.score, rating.count ? `(${rating.count} ratings)` : ""].filter(Boolean).join(" ") : rating;
  return <>
    <nav className="nh-detail-tabs" aria-label="Escort details sections">
      {tabs.map(tab => <button key={tab} type="button" className={active === tab ? "active" : ""} aria-current={active === tab ? "page" : undefined} onClick={() => setActive(tab)}>{tab}</button>)}
    </nav>
    <div className="nh-detail-tab-content">
      {active === "Profile" && <section className="nh-reference-information" aria-label="Profile information">
        <div className="nh-information-card-heading"><span>PROFILE DETAILS</span><h2>Information</h2></div>
        <DetailRow label="Profile name" value={profile.name}/>
        <DetailRow label="Rank" value={profile.rank}/>
        <DetailRow label="Rating" value={ratingText}/>
        <DetailRow label="Age" value={profile.age ? `${profile.age} years old` : ""}/>
        <DetailRow label="From" value={profile.from || profile.nationality}/>
        <DetailRow label="Languages" value={Array.isArray(profile.languages) ? profile.languages.join(", ") : profile.languages}/>
        <DetailRow label="Interested in" value={profile.interestedIn || profile.interested_in}/>
        <DetailRow label="Gender" value={profile.gender}/>
        <DetailRow label="Sexual orientation" value={profile.sexualOrientation || profile.orientation}/>
        <DetailRow label="Body type" value={profile.bodyType || profile.body_type}/>
        <DetailRow label="Height" value={profile.height}/>
        <DetailRow label="Weight" value={profile.weight}/>
        <DetailRow label="Ethnicity" value={profile.ethnicity}/>
        <DetailRow label="Hair" value={profile.hair}/>
        <DetailRow label="Eye color" value={profile.eyeColor || profile.eye_color}/>
        <DetailRow label="Subculture" value={profile.subculture}/>
        <DetailRow label="County" value={profile.county}/>
        <DetailRow label="City / Town" value={profile.area}/>
        <DetailRow label="Working hours" value={profile.workingHours}/>
        <TagSection title="Specifics" items={profile.specifics}/>
        <TagSection title="Interests" items={profile.interests}/>
        <TagSection title="Services" items={profile.services} emptyText="Service details have not been provided."/>
        <TagSection title="Nearby areas" items={profile.nearbyAreas} emptyText="Nearby areas have not been provided."/>
        <TagSection title="Working days" items={profile.availableDays} emptyText="Working days have not been provided."/>
        {(profile.liveStatus || profile.liveViewers || profile.roomTokens || profile.privateRate) && <div className="nh-detail-tag-section"><h3>Live room</h3><DetailRow label="Status" value={profile.liveStatus}/><DetailRow label="Viewers" value={profile.liveViewers}/><DetailRow label="Room tokens" value={profile.roomTokens}/><DetailRow label="Private rate" value={profile.privateRate}/></div>}
        <TagSection title="Tip menu" items={profile.tipMenu}/>
      </section>}
      {active === "Videos" && <section className="nh-tab-media-grid" aria-label="Videos">{videos.length ? videos.map((video, index) => { const src = typeof video === "string" ? video : video.url; return src ? <button className="nh-video-launcher" type="button" key={index} onClick={() => setSelectedVideo({src, poster: typeof video === "object" ? video.thumbnail : undefined, title: `${profile.name} video ${index + 1}`})} aria-label={`Play ${profile.name} video ${index + 1}`}><span className="nh-video-launcher-thumb">{typeof video === "object" && video.thumbnail ? <img src={video.thumbnail} alt="" /> : <span className="nh-video-placeholder">VIDEO</span>}<span className="nh-video-play-icon" aria-hidden="true">▶</span></span><span className="nh-video-launcher-label">Play video {index + 1}</span></button> : null; }) : <p className="nh-tab-empty">No videos uploaded yet.</p>}</section>}
      {active === "Images" && <section className="nh-tab-media-grid" aria-label="Images">{photos.length ? photos.map((src, index) => <figure className="nh-tab-image" key={index}><img src={src} alt={profile.name + " photo " + (index + 1)} loading="lazy"/></figure>) : <p className="nh-tab-empty">No images uploaded yet.</p>}</section>}
      {active === "Fun Club" && <section className="nh-fun-club"><span className="nh-fun-club-label">FUN CLUB</span><h2>Connect with {profile.name}</h2><p>Exclusive updates and new content from this profile will appear here when available.</p><p className="nh-tab-empty">No Fun Club posts yet.</p></section>}
      {!hideDisclaimer && <section className="nh-site-disclaimer" aria-label="Site disclaimer"><h2>Site disclaimer</h2><p>NairobiHub is an adults-only directory. Profile details, contact information and media are supplied by profile owners or advertisers and are not independently guaranteed by NairobiHub. Verify information before relying on it, respect consent and privacy, and comply with applicable laws. Do not send money or share sensitive personal information with unverified contacts. Report content that appears false, non-consensual or otherwise inappropriate.</p></section>}
    </div>
      {selectedVideo && <div className="nh-video-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedVideo(null); }}>
        <section className="nh-video-modal" role="dialog" aria-modal="true" aria-label="Video player">
          <header className="nh-video-modal-header"><h2>{selectedVideo.title}</h2><button type="button" onClick={() => setSelectedVideo(null)} aria-label="Close video player">✕</button></header>
          <div className="nh-video-modal-stage"><video key={selectedVideo.src} controls autoPlay playsInline preload="metadata" poster={selectedVideo.poster}><source src={selectedVideo.src}/>Your browser does not support HTML video.</video></div>
          <footer className="nh-video-modal-footer"><span>Use the player controls for play, pause, seeking, volume, playback speed and full screen.</span><button type="button" onClick={() => setSelectedVideo(null)}>Close player</button></footer>
        </section>
      </div>}
  </>;
}
