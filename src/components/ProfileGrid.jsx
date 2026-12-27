"use client";
import {useEffect,useMemo,useState} from "react";
import ProfileCard from "./ProfileCard";
import {apiRequest} from "@/lib/api";

const modes=[{id:"list",label:"List view"},{id:"2",label:"2 per row"},{id:"4",label:"4 per row"},{id:"6",label:"6 per row"}];
const categories=[{id:"all",label:"All"},{id:"girls",label:"Girls"},{id:"gay",label:"Gay"},{id:"trans",label:"Trans"}];
const tierLabels={VIP:"VIP",PREMIUM:"Premium",REGULAR:"Regular"};

function ExploreTierDivider({tier}){
  const planName=tierLabels[tier] || tier;
  const directoryName=String(planName).toUpperCase();
  return <div className="explore-tier-divider explore-agency-divider" aria-label={`${planName} Escorts and Call girls in Kenya`}>
    <span className="explore-tier-divider-kicker">{planName} Escorts and Call girls in Kenya.</span>
    <span className="explore-tier-divider-title">{directoryName} ESCORTS AND CALL GIRLS ON NAIROBI HUB ESCORTS AND CALL GIRLS DIRECTORY</span>
  </div>;
}

function matchesCategory(profile,category){
  const value=String(profile.category||"").toLowerCase();
  if(category==="all")return true;
  if(category==="girls")return value==="women"||value==="girls"||value==="female"||value==="woman";
  if(category==="trans")return value.includes("trans");
  if(category==="gay")return value==="gay"||value==="gay men";
  return true;
}
function tierForListing(listing){
  const plan=listing.subscriptions?.[0]?.plan;
  const value=String(plan?.slug || plan?.name || listing.subscriptionTier || "REGULAR").toUpperCase();
  if(value.includes("VIP"))return "VIP";
  if(value.includes("PREMIUM"))return "PREMIUM";
  return "REGULAR";
}
function normalizeListing(listing){
  const firstImage=listing.media?.find(item=>item.type==="IMAGE")?.url;
  const subscription=listing.subscriptions?.[0];
  const subscriptionActive=subscription?.status==="ACTIVE" && (!subscription.expiresAt || new Date(subscription.expiresAt).getTime()>Date.now());
  const isActive=listing.status==="APPROVED" && listing.isPublished===true && subscriptionActive;
  return {
    ...listing,id:listing.slug || listing.id,image:firstImage || "/images/profile-placeholder.webp",
    category:listing.orientation==="GAY"?"gay":listing.gender==="WOMAN"?"women":listing.gender==="TRANSGENDER"?"trans":String(listing.gender||"").toLowerCase(),
    tier:tierForListing(listing),advertStatus:isActive?"ACTIVE":"INACTIVE",isLiveListing:true
  };
}
export default function ProfileGrid({county}){
  const [layout,setLayout]=useState("2");
  const [category,setCategory]=useState("all");
  const [liveListings,setLiveListings]=useState([]);
  const [loadError,setLoadError]=useState("");
  useEffect(()=>{
    let active=true;
    apiRequest("/listings").then(result=>{
      if(!active)return;
      const items=Array.isArray(result)?result:Array.isArray(result?.listings)?result.listings:[];
      setLiveListings(items.map(normalizeListing));
    }).catch(error=>{if(active)setLoadError(error.message||"Unable to load current listings.");});
    return()=>{active=false;};
  },[]);
  const allProfiles=liveListings;
  const scoped=useMemo(()=>allProfiles.filter(profile=>!county||String(profile.county||"").toLowerCase()===county.toLowerCase()),[allProfiles,county]);
  const filteredProfiles=useMemo(()=>scoped.filter(profile=>matchesCategory(profile,category)),[scoped,category]);
  const groups=["VIP","PREMIUM","REGULAR"].map(tier=>({tier,profiles:filteredProfiles.filter(profile=>tierFor(profile)===tier)})).filter(group=>group.profiles.length);
  return <div className="listing-results">
    <nav className="eros-category-filter" aria-label="Browse profile categories">
      {categories.map(item=><button key={item.id} type="button" className={category===item.id?"active":""} aria-pressed={category===item.id} onClick={()=>setCategory(item.id)}>{item.label}</button>)}
    </nav>
    <div className="listing-tools"><span className="muted">{filteredProfiles.length} {filteredProfiles.length===1?"profile":"profiles"}</span><div className="view-switch" role="group" aria-label="Listing display">
      {modes.map(mode=><button key={mode.id} type="button" className={layout===mode.id?"active":""} aria-label={mode.label} title={mode.label} aria-pressed={layout===mode.id} onClick={()=>setLayout(mode.id)}><span className={`view-symbol ${mode.id}`}>{mode.id==="list"?"☷":mode.id}</span></button>)}
    </div></div>
    {loadError&&<p className="muted" role="status">{loadError}</p>}
    {groups.length?groups.map((group,index)=><div key={group.tier}>
      {index>0&&<ExploreTierDivider tier={group.tier}/>} 
      
      <section className={`listing-tier-section tier-section-${group.tier.toLowerCase()}`}>
        
        <div className={`profile-grid view-${layout}`}>{group.profiles.map(profile=><ProfileCard key={profile.id} profile={profile}/>)}</div>
      </section>
    </div>):<div className="eros-filter-empty">No profiles are currently listed in this category.</div>}
  </div>;
}