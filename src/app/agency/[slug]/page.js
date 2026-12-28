"use client";
import Link from "next/link";
import {useParams} from "next/navigation";
import {useEffect,useState} from "react";
import {apiRequest} from "@/lib/api";
import ProfileCard from "@/components/ProfileCard";

function normalizeAgencyListing(listing){
 const subscription=listing.subscriptions?.[0];
 const plan=subscription?.plan;
 const active=listing.status==="APPROVED"&&listing.isPublished===true&&subscription?.status==="ACTIVE"&&(!subscription.expiresAt||new Date(subscription.expiresAt).getTime()>Date.now());
 const planName=String(plan?.slug||plan?.name||"REGULAR").toUpperCase();
 const tier=planName.includes("VIP")?"VIP":planName.includes("PREMIUM")?"PREMIUM":"REGULAR";
 return {...listing,id:listing.slug||listing.id,image:listing.media?.find(item=>item.type==="IMAGE")?.url||"/images/profile-placeholder.webp",tier,advertStatus:active?"ACTIVE":"INACTIVE"};
}
export default function AgencyPage(){
 const params=useParams();
 const slug=String(params?.slug||"");
 const [agency,setAgency]=useState(null);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 useEffect(()=>{
   if(!slug)return;
   let active=true;
   setLoading(true);setError("");setAgency(null);
   apiRequest(`/agencies/${encodeURIComponent(slug)}`).then(result=>{if(active)setAgency(result?.agency||result)})
     .catch(requestError=>{if(active)setError(requestError.message||"Unable to load this agency.")})
     .finally(()=>{if(active)setLoading(false)});
   return()=>{active=false};
 },[slug]);
 if(loading)return <main className="page-content"><p role="status">Loading agency…</p></main>;
 if(error||!agency)return <main className="page-content"><Link className="back" href="/">← Back to directory</Link><div className="empty-state"><h1>Agency unavailable</h1><p role="alert">{error||"This agency could not be found."}</p></div></main>;
 const profiles=(agency.listings||[]).map(normalizeAgencyListing);
 return <main className="page-content nh-agency-page">
   <Link className="back" href="/">← Back to directory</Link>
   {agency.bannerImageUrl && <div className="nh-agency-banner" style={{ width: "100%", aspectRatio: "16 / 5", maxHeight: 340, minHeight: 150, overflow: "hidden", borderRadius: 16, marginBottom: 24, background: "#f3f4f6" }}>
     <img src={agency.bannerImageUrl} alt={agency.name + " agency banner"} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
   </div>}
   <div className="eyebrow">AGENCY DIRECTORY</div>
   <h1>{agency.name}</h1>
   <p className="lead">{[agency.area,agency.county].filter(Boolean).join(", ")}</p>
   {agency.phone&&<p className="nh-agency-phone"><strong>Phone:</strong> <a href={`tel:${agency.phone}`}>{agency.phone}</a></p>}
   {agency.email&&<p className="nh-agency-email"><strong>Email:</strong> <a href={`mailto:${agency.email}`}>{agency.email}</a></p>}
   {agency.description&&<p className="nh-agency-description">{agency.description}</p>}
   <section className="location-content"><div className="section-heading"><h2>Agency profiles</h2></div>
    {profiles.length?<div className="profile-grid view-4">{profiles.map(profile=><ProfileCard key={profile.id} profile={profile}/>)}</div>:<div className="empty-state"><h2>No profiles added yet</h2><p>Profiles associated with this agency will appear here once they are added.</p></div>}
   </section>
 </main>;
}
