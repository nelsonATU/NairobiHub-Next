"use client";
import Link from "next/link";

export default function ProfileCard({profile}){
  return <article className="profile-card eros-card eros-minimal-card">
    <Link className="profile-art eros-card-art eros-minimal-card-art" href={`/escort/${profile.id}`} aria-label={`View ${profile.name}'s profile`}>
      <img src={profile.image} alt={`${profile.name} profile`} loading="lazy"/>
      <span className="eros-card-caption">
        <strong>{profile.name}</strong>
        <span>{profile.area}{profile.county ? `, ${profile.county}` : ""}</span>
      </span>
    </Link>
  </article>;
}
