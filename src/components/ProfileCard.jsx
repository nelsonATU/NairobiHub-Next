"use client";
import Link from "next/link";
export default function ProfileCard({profile}){
  const photos=profile.photoCount ?? 1;
  const videos=profile.videoCount ?? 0;
  const highlights=profile.highlights ?? [profile.category, "Independent"];
  return <article className="profile-card eros-card">
    <Link className="profile-art eros-card-art" href={`/escort/${profile.id}`} aria-label={`View ${profile.name}'s profile`}>
      <img src={profile.image} alt={`${profile.name} profile`} loading="lazy"/>
      <span className={`tier-tag tier-${String(profile.tier||"regular").toLowerCase()}`}>{profile.tier||"REGULAR"}</span>
      <span className="media-count"><span>▧ {photos}</span>{videos>0&&<span>▶ {videos}</span>}</span>
    </Link>
    <div className="profile-info eros-card-info">
      <div className="profile-name"><Link href={`/escort/${profile.id}`}><h3>{profile.name}, {profile.age}</h3></Link>
        <button className="heart" aria-label={`Save ${profile.name}`} onClick={e=>{e.preventDefault();try{const saved=JSON.parse(localStorage.getItem("nairobihub-favourites")||"[]");const next=saved.includes(profile.id)?saved.filter(x=>x!==profile.id):[...saved,profile.id];localStorage.setItem("nairobihub-favourites",JSON.stringify(next));e.currentTarget.textContent=next.includes(profile.id)?"♥":"♡"}catch{}}}>♡</button>
      </div>
      <p className="card-location">⌖ {profile.area}, {profile.county}</p>
      <p className="card-summary">{profile.description}</p>
      <div className="card-highlights">{highlights.slice(0,3).map((item,index)=><span key={index}>{item}</span>)}</div>
      <div className="profile-bottom"><span>{photos} photos{videos>0?` · ${videos} videos`:""}</span><Link href={`/escort/${profile.id}`}>View profile →</Link></div>
    </div>
  </article>;
}
