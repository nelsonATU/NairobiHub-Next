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
  return <article className="profile-card eros-card eros-minimal-card">
    <Link className="profile-art eros-card-art eros-minimal-card-art" href={`/escort/${encodeURIComponent(profile.id)}`} aria-label={`View ${profile.name}'s profile`}>
      <img src={profile.image} alt={`${profile.name} profile`} loading="lazy"/>
      <span className="profile-tier-badge-wrap"><span className={"listing-tier-badge tier-" + String(profile.tier || "REGULAR").toLowerCase()}>{profile.tier || "REGULAR"}</span><span className={"listing-status-badge " + (profile.advertStatus === "ACTIVE" ? "status-active" : "status-inactive")}>{profile.advertStatus === "ACTIVE" ? "Active" : "Inactive"}</span></span>
      <span className="eros-card-caption"><strong>{profile.name}</strong><span>{profile.area}{profile.county ? `, ${profile.county}` : ""}</span></span>
    </Link>
    <button type="button" className={`profile-favourite-button ${saved?"is-saved":""}`} onClick={toggleFavourite} aria-label={saved?`Remove ${profile.name} from favourites`:`Save ${profile.name} to favourites`} aria-pressed={saved}>{saved?"♥":"♡"}</button>
  </article>;
}
