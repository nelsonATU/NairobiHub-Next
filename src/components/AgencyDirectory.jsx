"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {apiRequest} from "@/lib/api";

export default function AgencyDirectory({county}){
 const [agencies,setAgencies]=useState([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 useEffect(()=>{
   let active=true;
   apiRequest("/agencies").then(result=>{
     if(!active)return;
     setAgencies(Array.isArray(result)?result:Array.isArray(result?.agencies)?result.agencies:[]);
   }).catch(requestError=>{if(active)setError(requestError.message||"Unable to load agency listings.")})
     .finally(()=>{if(active)setLoading(false)});
   return()=>{active=false};
 },[]);
 const visibleAgencies=county?agencies.filter(agency=>String(agency.county||"").toLowerCase()===county.toLowerCase()):agencies;
 if(loading)return <section className="directory-section agency-section" aria-label="Agency listings"><h2>Agencies</h2><div className="agency-grid agency-skeletons"><div/><div/></div></section>;
 if(error)return <section className="directory-section agency-section"><h2>Agencies</h2><p className="directory-feedback" role="status">{error}</p></section>;
 if(!visibleAgencies.length)return null;
 return <section className="directory-section agency-section" aria-label="Agency listings">
   <div className="section-heading"><h2>Agencies</h2><span>{visibleAgencies.length} {visibleAgencies.length===1?"agency":"agencies"}</span></div>
   <div className="agency-grid">{visibleAgencies.map(agency=><Link className="agency-card" href={`/agency/${encodeURIComponent(agency.slug||agency.id)}`} key={agency.id}>
     <div className="agency-card-banner">
       {agency.bannerImageUrl?<img src={agency.bannerImageUrl} alt={agency.name+" banner"} loading="lazy"/>:<div className="agency-card-placeholder">{agency.name}</div>}
     </div>
     <div className="agency-card-content">
       <h3>{agency.name}</h3>
       <p className="agency-card-location">{[agency.area,agency.county].filter(Boolean).join(", ")}</p>
       {agency.phone&&<p className="agency-card-phone"><span aria-hidden="true">☎</span> {agency.phone}</p>}
       <span className="agency-card-action">View agency and escorts <span aria-hidden="true">→</span></span>
     </div>
   </Link>)}</div>
 </section>;
}
