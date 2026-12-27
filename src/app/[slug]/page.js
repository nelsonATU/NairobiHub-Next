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
    const areaNames=county.name==="Nairobi"?nairobiAreas:(profileAreas.length?profileAreas:[county.name+" Town"]);
    const countyAreaLinks=areaNames.map(name=>({name,match:areas.find(a=>a.name.toLowerCase()===name.toLowerCase())}));

    return <main className="directory-wrap county-directory-page">
      <section className="directory-section county-area-section">
        <div className="section-heading"><div><div className="eyebrow">EXPLORE LOCATIONS</div><h1>Areas in {county.name}</h1></div></div>
        <div className="area-grid">{countyAreaLinks.map(area=>area.match?<Link className="area-chip" href={area.match.href} key={area.name}>{area.name}</Link>:<span className="area-chip" key={area.name}>{area.name}</span>)}</div>
      </section>
      <section className="directory-section agency-section">
        <div className="section-heading"><div><div className="eyebrow">LOCAL AGENCIES</div><h2>Agencies in {county.name}</h2></div></div>
        {countyAgencies.length?<div className="agency-grid">{countyAgencies.map(agency=><Link className="agency-card" href={agency.href} key={agency.id}><div className="agency-mark">NH</div><div><h3>{agency.name}</h3><p>{agency.area}, {agency.county}</p><small>View agency profiles →</small></div></Link>)}</div>:null}
      </section>
      <section className="directory-section county-escorts-section">
        <div className="section-heading"><div><div className="eyebrow">INDEPENDENT LISTINGS</div><h2>Escorts in {county.name}</h2></div></div>
        {countyProfiles.length?<ProfileGrid profiles={countyProfiles}/>:null}
      </section>
      <LocationSeoSection location={county.name} county={county.name}/>
      {!countyProfiles.length&&!countyAgencies.length?<LocationFaq location={county.name}/>:null}
    </main>;
  }

  const matches=profiles.filter(p=>(p.area||"").toLowerCase()===loc.name.toLowerCase()||(p.county||"").toLowerCase()===loc.name.toLowerCase());
  return <main className="page-content location-page"><div className="breadcrumbs"><Link href="/">Home</Link> / {loc.name}</div><div className="eyebrow">AREA DIRECTORY</div><h1>{loc.name}</h1><p className="lead">Explore listings in {loc.name}, Kenya.</p><h2>Profiles in {loc.name}</h2>{matches.length?<ProfileGrid profiles={matches}/>:null}<LocationSeoSection location={loc.name}/>{!matches.length?<LocationFaq location={loc.name}/>:null}<section className="location-content"><h2>Explore more locations</h2><div className="area-grid">{counties.slice(0,80).map(a=><Link className="area-chip" href={a.href} key={a.href}>{a.name}</Link>)}</div></section></main>;
}
