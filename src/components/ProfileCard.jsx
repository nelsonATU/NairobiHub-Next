"use client";
import {useEffect,useState} from "react";
import Link from "next/link";

export default function ProfileCard({profile}){
  const [saved,setSaved]=useState(false);
  useEffect(()=>{
    const sync=()=>{try{setSaved(JSON.parse(localStorage.getItem("nairobihub-favourites")||"[]").includes(profile.id))}catch{setSaved(false)}};
    sync();
    window.addEventListener("storage",sync);
    window.addEventListener("nairobihub-favourites-change",sync);
    return()=>{window.removeEventListener("storage",sync);window.removeEventListener("nairobihub-favourites-change",sync)};
  },[profile.id]);
  const toggleFavourite=()=>{
    let ids=[];
    try{ids=JSON.parse(localStorage.getItem("nairobihub-favourites")||"[]")}catch{}
    const next=ids.includes(profile.id)?ids.filter(id=>id!==profile.id):[...ids,profile.id];
    localStorage.setItem("nairobihub-favourites",JSON.stringify(next));
    setSaved(next.includes(profile.id));
    window.dispatchEvent(new Event("nairobihub-favourites-change"));
  };
  const tier=String(profile.tier||"REGULAR").toUpperCase();
  const tierLabel=tier==="VIP"?"VIP":tier==="PREMIUM"?"Premium":"Regular";
  const verified=profile.isVerified===true||Boolean(profile.verifiedAt);
  const online=profile.isOnline===true;
  const location=[profile.area,profile.county].filter(Boolean).join(", ");
  const phone=String(profile.phone||profile.whatsapp||"").trim();
  const phoneHref=phone.replace(/[^+\\d]/g,"");
  return <article className="profile-card eros-card eros-minimal-card">
    <Link className="profile-card-link" href={`/escort/${encodeURIComponent(profile.id)}`} aria-label={`View ${profile.name}'s profile`}>
      <span className="profile-art eros-card-art eros-minimal-card-art">
        <img src={profile.image||"/images/profile-placeholder.webp"} alt={`${profile.name} profile`} loading="lazy"/>
        <span className="profile-tier-badge-wrap">
          <span className={`listing-tier-badge tier-${tier.toLowerCase()}`}>{tierLabel}</span>
            {profile.advertStatus==="INACTIVE"&&<span className="listing-status-badge inactive">Inactive · Testing</span>}
        </span>
        {(verified||online)&&<span className="profile-trust-indicators">
          {verified&&<span className="profile-trust-badge verified">Verified</span>}
          {online&&<span className="profile-trust-badge online"><i aria-hidden="true"/>Online</span>}
        </span>}
        <span className="eros-card-caption"><strong>{profile.name}</strong><span>{location||"Kenya"}</span></span>
      </span>
      <span className="profile-card-meta">
        <strong>{profile.name}</strong>
        <span>{location||"Kenya"}</span>
      </span>
    </Link>
    <button type="button" className={`profile-favourite-button ${saved?"is-saved":""}`} onClick={toggleFavourite} aria-label={saved?`Remove ${profile.name} from favourites`:`Save ${profile.name} to favourites`} aria-pressed={saved}>{saved?"♥":"♡"}</button>
  </article>;
}
