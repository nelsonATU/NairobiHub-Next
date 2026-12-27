"use client";
import {useEffect,useMemo,useState} from "react";
import ProfileCard from "./ProfileCard";
import Link from "next/link";
import {apiRequest} from "@/lib/api";


const modes=[{id:"list",label:"List view"},{id:"2",label:"2 per row"},{id:"4",label:"4 per row"},{id:"6",label:"6 per row"}];
const categories=[{id:"all",label:"All profiles"},{id:"girls",label:"Women"},{id:"gay",label:"Gay"},{id:"trans",label:"Trans"}];
const statuses=[{id:"all",label:"All adverts"},{id:"ACTIVE",label:"Active"},{id:"INACTIVE",label:"Inactive"}];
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
    ...listing,id:listing.slug || listing.id,image:firstImage || listing.profilePhotoUrl || "/images/profile-placeholder.webp",
    category:listing.orientation==="GAY"?"gay":listing.gender==="WOMAN"?"women":listing.gender==="TRANSGENDER"?"trans":String(listing.gender||"").toLowerCase(),
    tier:tierForListing(listing),advertStatus:isActive?"ACTIVE":"INACTIVE",isLiveListing:true
  };
}
export default function ProfileGrid({county,favouritesOnly=false}){
  const [layout,setLayout]=useState("2");
  const [category,setCategory]=useState("all");
  const [status,setStatus]=useState("all");
  const [query,setQuery]=useState("");
  const [selectedCounty,setSelectedCounty]=useState(county||"all");
  const [selectedArea,setSelectedArea]=useState("");
  const [counties,setCounties]=useState([]);
  const [countyAreas,setCountyAreas]=useState([]);
  const [location,setLocation]=useState("all");
  const [sort,setSort]=useState("featured");
  const [favouriteIds,setFavouriteIds]=useState([]);
  const [liveListings,setLiveListings]=useState([]);
  const [loadError,setLoadError]=useState("");
  const [loading,setLoading]=useState(true);
  const [visibleCount,setVisibleCount]=useState(24);
  useEffect(()=>{
    try{setFavouriteIds(JSON.parse(localStorage.getItem("nairobihub-favourites")||"[]"))}catch{setFavouriteIds([])}
    const sync=()=>{try{setFavouriteIds(JSON.parse(localStorage.getItem("nairobihub-favourites")||"[]"))}catch{setFavouriteIds([])}};
    window.addEventListener("storage",sync);
    window.addEventListener("nairobihub-favourites-change",sync);
    return()=>{window.removeEventListener("storage",sync);window.removeEventListener("nairobihub-favourites-change",sync)};
  },[]);
  useEffect(()=>{
    let active=true;
    apiRequest("/listings").then(result=>{
      if(!active)return;
      const items=Array.isArray(result)?result:Array.isArray(result?.listings)?result.listings:[];
      setLiveListings(items.map(normalizeListing));
    }).catch(error=>{if(active)setLoadError(error.message||"Unable to load current listings.");})
      .finally(()=>{if(active)setLoading(false)});
    return()=>{active=false;};
  },[]);
  const allProfiles=liveListings;
  useEffect(()=>{let active=true;apiRequest("/locations/counties").then(result=>{if(active)setCounties(Array.isArray(result?.counties)?result.counties:[])}).catch(()=>{});return()=>{active=false}},[]);
  const countyNames=counties.map(item=>item.name);
  const activeCountyName=selectedCounty!=="all"?selectedCounty:county;
  const activeCountyRecord=counties.find(item=>String(item.name||"").toLowerCase()===String(activeCountyName||"").toLowerCase());
  useEffect(()=>{
    let active=true;
    if(!activeCountyRecord?.slug){setCountyAreas([]);return()=>{active=false};}
    apiRequest("/locations/areas?county="+encodeURIComponent(activeCountyRecord.slug))
      .then(result=>{if(active)setCountyAreas(Array.isArray(result?.areas)?result.areas:[])})
      .catch(()=>{if(active)setCountyAreas([])});
    return()=>{active=false};
  },[activeCountyRecord?.slug]);
  const locations=useMemo(()=>Array.from(new Set(allProfiles.map(p=>[p.area,p.county].filter(Boolean).join(", ")).filter(Boolean))).sort((a,b)=>a.localeCompare(b)),[allProfiles]);
  const filteredProfiles=useMemo(()=>{
    const needle=query.trim().toLowerCase();
    const result=allProfiles.filter(profile=>{
      const place=[profile.area,profile.county].filter(Boolean).join(", ");
      const searchable=[profile.name,profile.displayName,profile.area,profile.county,profile.shortDescription,profile.description].filter(Boolean).join(" ").toLowerCase();
      return (!(county||selectedCounty!=="all")||String(profile.county||"").toLowerCase()===(selectedCounty!=="all"?selectedCounty:county).toLowerCase())
        && (!selectedArea.trim()||String(profile.area||"").toLowerCase().includes(selectedArea.trim().toLowerCase()))
        && matchesCategory(profile,category)
        && (status==="all"||profile.advertStatus===status)
        && (location==="all"||place===location)
        && (!needle||searchable.includes(needle))
        && (!favouritesOnly||favouriteIds.includes(profile.id));
    });
    return result.sort((a,b)=>{
      if(sort==="name")return String(a.name||"").localeCompare(String(b.name||""));
      if(sort==="newest")return new Date(b.createdAt||0)-new Date(a.createdAt||0);
      const rank={VIP:0,PREMIUM:1,REGULAR:2};
      return (rank[a.tier]??3)-(rank[b.tier]??3);
    });
  },[allProfiles,county,selectedCounty,selectedArea,category,status,location,query,sort,favouritesOnly,favouriteIds]);
  useEffect(()=>{setVisibleCount(24)},[query,location,selectedCounty,selectedArea,category,status,sort,favouritesOnly]);
  const visibleProfiles=filteredProfiles.slice(0,visibleCount);
  const groups=["VIP","PREMIUM","REGULAR"].map(tier=>({tier,profiles:visibleProfiles.filter(profile=>profile.tier===tier)})).filter(group=>group.profiles.length);
  const clearFilters=()=>{setQuery("");setLocation("all");setSelectedCounty(county||"all");setSelectedArea("");setCategory("all");setStatus("all");setSort("featured");setVisibleCount(24)};
  return <div className="listing-results">
    {!favouritesOnly&&<div className="directory-search-panel">
      <label className="directory-search-field"><span className="sr-only">Search profiles or locations</span><span aria-hidden="true">⌕</span><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search by name, area or county…" /></label>
      <label className="directory-select-field"><span className="sr-only">Filter by county</span><select value={selectedCounty} onChange={event=>{setSelectedCounty(event.target.value);setSelectedArea("");setLocation("all");}}><option value="all">All 47 counties</option>{countyNames.map(name=><option key={name} value={name}>{name} County</option>)}</select></label>
      <label className="directory-select-field"><span className="sr-only">Filter by area</span><input value={selectedArea} onChange={event=>setSelectedArea(event.target.value)} placeholder="Filter by area / estate…" /></label>
      <label className="directory-select-field"><span className="sr-only">Sort profiles</span><select value={sort} onChange={event=>setSort(event.target.value)}><option value="featured">Featured first</option><option value="newest">Newest first</option><option value="name">Name A–Z</option></select></label>
    </div>}
    <nav className="eros-category-filter" aria-label="Browse profile categories">
      {categories.map(item=><button key={item.id} type="button" className={category===item.id?"active":""} aria-pressed={category===item.id} onClick={()=>setCategory(item.id)}>{item.label}</button>)}
    </nav>
    <div className="listing-filter-row"><nav className="listing-status-filter" aria-label="Advert status">{statuses.map(item=><button key={item.id} type="button" className={status===item.id?"active":""} aria-pressed={status===item.id} onClick={()=>setStatus(item.id)}>{item.label}</button>)}</nav>
      <div className="view-switch" role="group" aria-label="Listing display">{modes.map(mode=><button key={mode.id} type="button" className={layout===mode.id?"active":""} aria-label={mode.label} title={mode.label} aria-pressed={layout===mode.id} onClick={()=>setLayout(mode.id)}><span className={`view-symbol ${mode.id}`}>{mode.id==="list"?"☷":mode.id}</span></button>)}</div>
    </div>
    {loadError&&<p className="directory-feedback" role="alert">{loadError}</p>}
    {loading&&!liveListings.length&&!loadError&&<div className="directory-loading" role="status"><span className="loading-dot"/>Loading profiles from NairobiHub…</div>}
    {!loading&&groups.length?groups.map((group,index)=><div key={group.tier}>
      {index>0&&<ExploreTierDivider tier={group.tier}/>}
      <section className={`listing-tier-section tier-section-${group.tier.toLowerCase()}`}>
        <div className={`profile-grid view-${layout}`}>{group.profiles.map(profile=><ProfileCard key={profile.id} profile={profile}/>)}</div>
      </section>
    </div>):!loading&&<div className="eros-filter-empty">
      {favouritesOnly?<><h3>No saved profiles yet</h3><p>Save profiles using the heart icon and they will appear here.</p><button type="button" onClick={clearFilters}>Browse profiles</button></>:<>
        <div className="empty-location-icon" aria-hidden="true">⌖</div>
        <p className="eyebrow">NAIROBIHUB LOCAL DIRECTORY</p>
        <h3>{selectedArea.trim()?"No profiles in "+selectedArea.trim()+" yet":"No profiles found"+(activeCountyName?" in "+activeCountyName+" County":" in this selection")}</h3>
        <p>{selectedArea.trim()?"We haven’t received any advertiser profiles for "+selectedArea.trim()+" yet. You could be the first to create a profile in this area.":"There are currently no profiles matching this location. Help grow the directory by creating a profile in this area."}</p>
        <Link className="button primary empty-location-cta" href={"/model/apply"+(activeCountyName?"?county="+encodeURIComponent(activeCountyName)+(selectedArea.trim()?"&area="+encodeURIComponent(selectedArea.trim()):""):"")}>Register {selectedArea.trim()?"in "+selectedArea.trim():"in this area"}</Link>
        {activeCountyName&&countyAreas.length>0&&<div className="nearby-area-discovery">
          <h4>Explore other areas in {activeCountyName} County</h4>
          <p>There may be profiles in another area nearby. Choose an area below to check its listings.</p>
          <div className="nearby-area-chips">{countyAreas.filter(area=>area.name.toLowerCase()!==selectedArea.trim().toLowerCase()).slice(0,12).map(area=><button type="button" key={area.id} onClick={()=>{setSelectedArea(area.name);setLocation("all");setQuery("");setCategory("all");setStatus("all");}}>{area.name}<span>View listings →</span></button>)}</div>
        </div>}
        <button type="button" className="empty-clear-filters" onClick={clearFilters}>Clear filters and browse all profiles</button>
      </>}
    </div>}
    {!loading&&visibleProfiles.length<filteredProfiles.length&&<button type="button" className="directory-load-more" onClick={()=>setVisibleCount(count=>count+24)}>Load more profiles</button>}
  </div>;
}
