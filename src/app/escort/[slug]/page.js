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
    <section className="nh-site-disclaimer" aria-label="Site disclaimer">
      <h2>Site disclaimer</h2>
      <p>NairobiHub is an adults-only directory. Profile details, contact information and media are supplied by profile owners or advertisers and are not independently guaranteed by NairobiHub. Verify information before relying on it, respect consent and privacy, and comply with applicable laws. Do not send money or share sensitive personal information with unverified contacts. Report content that appears false, non-consensual or otherwise inappropriate.</p>
    </section>
    <section className="nh-profile-faq" aria-labelledby="nh-profile-faq-heading">
      <span className="nh-feedback-kicker">PROFILE FAQ</span>
      <h2 id="nh-profile-faq-heading">Frequently asked questions about {name}</h2>
      <div className="nh-profile-faq-list">
        <details open><summary>Who is {name}?</summary><p>This NairobiHub directory page presents the profile information supplied for {name}{location ? ` in ${location}` : ""}. Review the profile details, photos and any available videos above for the information currently provided.</p></details>
        <details open><summary>Where is {name} located?</summary><p>{location ? `The listed location for this profile is ${location}. ` : "A specific area or county has not been provided on this profile. "}Contact the profile owner to confirm the current location and any arrangements before travelling.</p></details>
        <details open><summary>How can I contact {name}?</summary><p>{phone ? `The profile displays the contact number ${profile.phone || profile.whatsapp}. Use the call or WhatsApp contact option shown near the top of this page, and confirm details directly.` : "No phone number is currently displayed. Check back for profile updates or use the available NairobiHub listing information."}</p></details>
        <details open><summary>What information is available on this profile?</summary><p>Available information may include profile details, location, working hours, interests, services, photos and videos. Sections without supplied information are marked accordingly; details can change and should be confirmed with the profile owner.</p></details>
        <details open><summary>Does NairobiHub independently verify all profile information?</summary><p>No. Profile details and media are supplied by profile owners or advertisers and are not independently guaranteed. Use care, protect your personal information and report content that appears false, non-consensual or inappropriate.</p></details>
        <details open><summary>How can I report a concern about this profile?</summary><p>Use the report option available alongside comments or reviews to flag feedback, or contact NairobiHub through its available support channels if the concern relates to profile information or media.</p></details>
      </div>
    </section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        { "@type": "Question", "name": `Who is ${name}?`, "acceptedAnswer": { "@type": "Answer", "text": `This NairobiHub directory page presents the profile information supplied for ${name}${location ? ` in ${location}` : ""}. Review the profile details and available media for current information.` } },
        { "@type": "Question", "name": `Where is ${name} located?`, "acceptedAnswer": { "@type": "Answer", "text": location ? `The listed location is ${location}. Contact the profile owner to confirm the current location before travelling.` : "A specific area or county has not been provided on this profile. Contact the profile owner to confirm location." } },
        { "@type": "Question", "name": `How can I contact ${name}?`, "acceptedAnswer": { "@type": "Answer", "text": phone ? `The profile displays ${profile.phone || profile.whatsapp} as contact information. Confirm details directly with the profile owner.` : "No phone number is currently displayed on this profile." } },
        { "@type": "Question", "name": "Does NairobiHub independently verify all profile information?", "acceptedAnswer": { "@type": "Answer", "text": "No. Profile details and media are supplied by profile owners or advertisers and are not independently guaranteed. Verify details directly and report inappropriate content." } }
      ]
    }).replace(/</g, "\\u003c")}}/>
  </main>;
}
