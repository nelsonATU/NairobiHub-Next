import Link from "next/link";
import {notFound} from "next/navigation";
import {counties,areas,profiles,agencies} from "../../data/site-data";
import ProfileGrid from "../../components/ProfileGrid";

function LocationSeoSection({location,county}) {
  const applicationHref = "/model/apply" + (county ? "?county=" + encodeURIComponent(county) + "&area=" + encodeURIComponent(location) : "?area=" + encodeURIComponent(location));
  return <section className="directory-location-intro" aria-labelledby="directory-location-heading">
    <h2 id="directory-location-heading">Welcome to {location}, {location} escorts and call girls directory.</h2>
    <p>Are you an escort in {location}? Create your NairobiHub profile today and get listed in the local directory.</p>
    <p><strong>VIP listings</strong> receive priority placement in the {location} directory and a VIP badge on the profile for greater visibility.</p>
    <Link href={applicationHref} className="directory-location-cta">Register now</Link>
  </section>;
}

function LocationFaq({location}) {
  return <section className="location-faq" aria-labelledby="location-faq-heading">
    <h2 id="location-faq-heading">Frequently asked questions about {location}</h2>
    <details open>
      <summary>Why are there no listings in {location} yet?</summary>
      <p>There are currently no published listings available for this location. New listings may appear as advertisers create profiles and complete the approval and subscription requirements.</p>
    </details>
    <details open>
      <summary>How can I create a listing in {location}?</summary>
      <p>Eligible advertisers can register on NairobiHub, create a profile, choose a subscription plan and submit the listing for review.</p>
    </details>
    <details open>
      <summary>How do I find listings in nearby areas?</summary>
      <p>Use the county and area links on this page to explore other locations in Kenya.</p>
    </details>
    <details open>
      <summary>Are listings available immediately after registration?</summary>
      <p>No. A submitted profile must meet NairobiHub's publication requirements before it appears in the public directory.</p>
    </details>
  </section>;
}


const slugify=(value="")=>value.toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const nairobiAreas=["CBD","Westlands","Parklands","Kilimani","Kileleshwa","Lavington","Karen","Lang'ata","Hurlingham","Eastleigh","South B","South C","Kasarani","Roysambu","Runda","Gigiri","Muthaiga","Spring Valley","Loresho","Ridgeways","Garden Estate","Embakasi","Donholm","Buruburu","Umoja","Kangemi","Dagoretti","Ngara","Pangani","Upper Hill"];

export function generateMetadata({params}) {
  const slug=params.slug;
  const location=[...counties,...areas].find(item=>item.href.split("/").filter(Boolean)[0]===slug);
  if(!location)return {title:"Kenya location directory | NairobiHub"};
  const county=counties.find(item=>item.href===location.href);
  const title=county
    ? `Escorts in ${location.name} County, Kenya | NairobiHub`
    : `Escorts in ${location.name}, Kenya | NairobiHub`;
  const description=county
    ? `Explore agency and independent directory listings in ${location.name} County, Kenya. Browse local areas and create a NairobiHub profile.`
    : `Explore directory listings in ${location.name}, Kenya. Browse local information and create a NairobiHub profile.`;
  return {title,description,alternates:{canonical:`https://nairobihub2-iota.vercel.app${location.href}`}};
}

export function generateStaticParams(){return [...counties,...areas].map(x=>({slug:x.href.split("/").filter(Boolean)[0]}))}

export default function LocationPage({params}){
  const slug=params.slug;
  const loc=[...counties,...areas].find(x=>x.href.split("/").filter(Boolean)[0]===slug);
  if(!loc)notFound();

  const county=counties.find(x=>x.href===loc.href);
  if(county){
    const countySlug=slugify(county.name);
    const countyProfiles=profiles.filter(p=>slugify(p.county||"")===countySlug);
    const countyAgencies=agencies.filter(a=>slugify(a.county||"")===countySlug);
    const profileAreas=[...new Set(countyProfiles.map(p=>p.area).filter(Boolean))];
    const areaNames=county.name==="Nairobi"?nairobiAreas:profileAreas;
    const countyAreaLinks=areaNames.map(name=>({name,match:areas.find(a=>a.name.toLowerCase()===name.toLowerCase())})).filter(area=>area.match);

    return <main className="directory-wrap county-directory-page">
      <nav className="location-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span>Kenya</span><span aria-hidden="true">/</span><span aria-current="page">{county.name}</span></nav>
      <section className="directory-section county-area-section">
        <div className="section-heading"><div><div className="eyebrow">EXPLORE {county.name.toUpperCase()}</div><h1>Areas in {county.name}</h1><p className="county-directory-hint">Select an area to narrow the directory to that location.</p></div><Link className="location-parent-link" href="/">All counties <span aria-hidden="true">→</span></Link></div>
        {countyAreaLinks.length ? <div className="area-grid county-area-grid">{countyAreaLinks.map(area=><Link className="area-chip" href={area.match.href} key={area.name}>{area.name}<span aria-hidden="true">→</span></Link>)}</div> : <p className="county-area-empty">Area links will appear here as local areas are added to this county directory.</p>}
      </section>
      <section className="directory-section agency-section">
        <div className="section-heading"><div><div className="eyebrow">LOCAL AGENCIES</div><h2>Agencies in {county.name}</h2></div></div>
        {countyAgencies.length?<div className="agency-grid">{countyAgencies.map(agency=><Link className="agency-card" href={agency.href} key={agency.id}><div className="agency-mark">NH</div><div><h3>{agency.name}</h3><p>{agency.area}, {agency.county}</p><small>View agency profiles →</small></div></Link>)}</div>:null}
      </section>
      <section className="directory-section county-escorts-section">
        <div className="section-heading"><div><div className="eyebrow">INDEPENDENT LISTINGS</div><h2>Escorts in {county.name}</h2></div></div>
        {countyProfiles.length?<ProfileGrid profiles={countyProfiles} county={county.name} showLocationSeo={false}/>:null}
      </section>
      <LocationSeoSection location={county.name} county={county.name}/>
      {!countyProfiles.length&&!countyAgencies.length?<LocationFaq location={county.name}/>:null}
    </main>;
  }

  const matches=profiles.filter(p=>(p.area||"").toLowerCase()===loc.name.toLowerCase());
  const parentCountyName=profiles.find(p=>(p.area||"").toLowerCase()===loc.name.toLowerCase())?.county;
  const parentCounty=counties.find(item=>item.name.toLowerCase()===String(parentCountyName||"").toLowerCase());
  const siblingAreas=[...new Set(profiles.filter(p=>parentCountyName&&p.county===parentCountyName&&p.area&&p.area.toLowerCase()!==loc.name.toLowerCase()).map(p=>p.area))].map(name=>areas.find(item=>item.name.toLowerCase()===name.toLowerCase())).filter(Boolean);
  return <main className="page-content location-page">
    <nav className="location-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span>{parentCounty?<><Link href={parentCounty.href}>{parentCounty.name}</Link><span aria-hidden="true">/</span></>:null}<span aria-current="page">{loc.name}</span></nav>
    <div className="eyebrow">AREA DIRECTORY</div><h1>{loc.name}</h1><p className="lead">Explore listings in {loc.name}, Kenya.</p>
    <h2>Profiles in {loc.name}</h2>{matches.length?<ProfileGrid profiles={matches} showLocationSeo={false}/>:null}<LocationSeoSection location={loc.name}/>{!matches.length?<LocationFaq location={loc.name}/>:null}
    <section className="location-content location-nearby-section">
      <div className="section-heading"><div><div className="eyebrow">KEEP EXPLORING</div><h2>{parentCounty?"More areas in "+parentCounty.name:"Explore Kenya by county"}</h2></div>{parentCounty?<Link className="location-parent-link" href={parentCounty.href}>View county <span aria-hidden="true">→</span></Link>:null}</div>
      {parentCounty&&siblingAreas.length?<div className="area-grid">{siblingAreas.map(area=><Link className="area-chip" href={area.href} key={area.href}>{area.name}</Link>)}</div>:!parentCounty?<div className="area-grid">{counties.map(item=><Link className="area-chip" href={item.href} key={item.href}>{item.name}</Link>)}</div>:<p className="county-area-empty">More area links will appear as local areas are added to this county directory.</p>}
    </section>
  </main>;
}
