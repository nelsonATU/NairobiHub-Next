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
 if(loading)return <section className="directory-section agency-section"><div className="agency-grid agency-skeletons"><div/><div/></div></section>;
 if(error)return <p className="directory-feedback" role="status">{error}</p>;
 const visibleAgencies=county?agencies.filter(agency=>String(agency.county||"").toLowerCase()===county.toLowerCase()):agencies;
 if(!visibleAgencies.length)return null;
 return <section className="directory-section agency-section" aria-label="Agency listings"><div className="agency-grid">{visibleAgencies.map(agency=><Link className="agency-card" href={`/agency/${encodeURIComponent(agency.slug||agency.id)}`} key={agency.id}><div className="agency-mark">NH</div><div><h3>{agency.name}</h3><p>{[agency.area,agency.county].filter(Boolean).join(", ")}</p><small>View agency profiles →</small></div></Link>)}</div></section>;
}
