"use client";
import Link from "next/link";

export default function ProfileCard({profile}){
  return <article className="profile-card eros-card eros-minimal-card">
    <Link className="profile-art eros-card-art eros-minimal-card-art" href={`/escort/${profile.id}`} aria-label={`View ${profile.name}'s profile`}>
      <img src={profile.image} alt={`${profile.name} profile`} loading="lazy"/>
      <span className="profile-tier-badge-wrap"><span className={"listing-tier-badge tier-" + String(profile.tier || "REGULAR").toLowerCase()}>{profile.tier || "REGULAR"}</span><span className={"listing-status-badge " + (profile.advertStatus === "ACTIVE" ? "status-active" : "status-inactive")}>{profile.advertStatus === "ACTIVE" ? "Active" : "Inactive"}</span></span>
      <span className="eros-card-caption">
        <strong>{profile.name}</strong>
        <span>{profile.area}{profile.county ? `, ${profile.county}` : ""}</span>
      </span>
    </Link>
  </article>;
}
