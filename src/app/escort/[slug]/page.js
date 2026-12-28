"use client";

import Link from "next/link";
import {useParams} from "next/navigation";
import {useEffect, useMemo, useState} from "react";
import {apiRequest} from "@/lib/api";
import ProfileDetailTabs from "@/components/ProfileDetailTabs";
import ListingFeedback from "@/components/ListingFeedback";

export default function ProfileDetail() {
  const params = useParams();
  const slug = String(params?.slug || "");
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError("");
    apiRequest(`/listings/${encodeURIComponent(slug)}?includeInactive=true`)
      .then((result) => {
        if (active) setProfile(result?.listing || result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load this profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [slug]);

  const media = useMemo(() => Array.isArray(profile?.media) ? profile.media : [], [profile]);
  if (loading) return <main className="detail-shell nh-reference-profile"><p role="status">Loading profile…</p></main>;
  if (error || !profile) return <main className="detail-shell nh-reference-profile">
    <Link className="back" href="/">← Back to directory</Link>
    <section className="nh-reference-information"><h1>Profile unavailable</h1><p role="alert">{error || "This profile could not be found."}</p><Link href="/">Return to directory</Link></section>
  </main>;

  const photos = media.filter(item => String(item.type).toUpperCase() === "IMAGE").map(item => item.url).filter(Boolean);
  const videos = media.filter(item => String(item.type).toUpperCase() === "VIDEO").map(item => ({url: item.url, thumbnail: item.thumbnailUrl || item.thumbnail})).filter(item => item.url);
  const image = photos[0] || profile.profilePhotoUrl || "/images/profile-placeholder.webp";
  const phone = String(profile.phone || profile.whatsapp || "").replace(/[^+\\d]/g, "");
  const whatsapp = String(profile.whatsapp || phone).replace(/[^\\d]/g, "").replace(/^0/, "254");
  const location = [profile.area, profile.county].filter(Boolean).join(", ");
  const name = profile.name || profile.displayName || "Profile";

  return <main className="detail-shell nh-reference-profile">
    <Link className="back" href="/">← Back to directory</Link>
    <section className="nh-profile-intro">
      <div className="nh-profile-photo"><img src={image} alt={name + " profile photo"}/></div>
      <div className="nh-profile-intro-copy">
        <h1>{name}</h1>
        {(profile.shortDescription || profile.description) && <p className="nh-reference-description">{profile.shortDescription || profile.description}</p>}
        <p className="nh-reference-phone">{profile.phone ? <a href={"tel:" + phone}>{profile.phone}</a> : "Phone not provided"}</p>
        {location && <p className="nh-profile-location">⌖ {location}</p>}
        {profile.advertStatus === "INACTIVE" || profile.isPublished === false ? <p className="listing-status-badge status-inactive">Inactive advert — subscription/payment required</p> : null}
        {phone && <div className="nh-reference-actions">
          <a className="nh-call-button" href={"tel:" + phone}>CALL {name.toUpperCase()}</a>
          {whatsapp && <a className="nh-chat-button" href={"https://wa.me/" + whatsapp} target="_blank" rel="noreferrer">Chat with {name}</a>}
        </div>}
      </div>
    </section>
    <ProfileDetailTabs profile={{
      ...profile,
      image,
      workingHours: profile.workingHours || profile.working_hours,
      bodyType: profile.bodyType || profile.body_type,
      sexualOrientation: profile.sexualOrientation || profile.orientation,
      availableDays: profile.availableDays || profile.available_days,
      nearbyAreas: profile.nearbyAreas || profile.nearby_areas,
    }} photos={photos} videos={videos}/>
    <ListingFeedback targetType="listings" targetId={profile.id}/>
  </main>;
}
