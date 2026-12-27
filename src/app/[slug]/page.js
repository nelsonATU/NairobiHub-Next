import Link from "next/link";
import {notFound} from "next/navigation";
import {counties,areas,profiles,agencies} from "../../data/site-data";
import ProfileGrid from "../../components/ProfileGrid";

function LocationSeoSection({location,county,relatedAreas=[],countyHref}) {
  const applicationHref = "/model/apply" + (county ? "?county=" + encodeURIComponent(county) + "&area=" + encodeURIComponent(location) : "?area=" + encodeURIComponent(location));
  const faqs = [
    { question: `How can I create a profile in ${location}?`, answer: `You can register on NairobiHub and submit your profile with ${location} as your preferred location. Your listing is subject to review and the selected subscription plan.` },
    { question: `Can an agency advertise in ${location}?`, answer: `Agency listings appear on NairobiHub county directories when agency information is available and eligible for publication.` },
    { question: `What listing plans are available?`, answer: `NairobiHub offers Regular, Premium and VIP listing plans. VIP listings receive priority placement and a VIP badge, while plan availability and benefits are shown during registration.` },
    { question: `How do I find listings in nearby areas?`, answer: `Use the county and area links on NairobiHub to explore other directory locations. Area pages are grouped under their county where that relationship is available.` }
  ];
  const structuredFaqs = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(item => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) };
  return <section className="directory-location-intro" aria-labelledby="directory-location-heading">
    <h2 id="directory-location-heading">Welcome to {location}, {location} escorts and call girls directory.</h2>
    <p>Are you an escort in {location}? Create your NairobiHub profile today and get listed in the local directory.</p>
    <p><strong>VIP listings</strong> receive priority placement in the {location} directory and a VIP badge on the profile for greater visibility.</p>
    <div className="location-seo-actions">
      <Link href={applicationHref} className="directory-location-cta">Register now</Link>
      {countyHref && <Link href={countyHref} className="location-seo-secondary">Explore {county || "county"} directory</Link>}
    </div>
    {relatedAreas.length>0&&<div className="location-seo-block">
      <h3>Explore areas in {county || location}</h3>
      <p>Browse other directory locations in this county.</p>
      <div className="location-seo-links">{relatedAreas.slice(0,16).map(area=><Link href={area.href} key={area.href}>{area.name}</Link>)}</div>
    </div>}
    <div className="location-seo-block">
      <h3>Advertise on NairobiHub</h3>
      <p>Independent advertisers can create a profile and choose an available listing plan during registration. County pages also help visitors discover agencies serving the selected location when agency listings are available.</p>
      <Link href={applicationHref} className="location-seo-text-link">Create a listing in {location} →</Link>
    </div>
    <div className="location-seo-block location-seo-faq">
      <h3>Frequently asked questions about {location}</h3>
      {faqs.map(item=><details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredFaqs)}} />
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
      <LocationSeoSection location={county.name} county={county.name} countyHref={county.href} relatedAreas={countyAreaLinks.filter(area=>area.match).map(area=>({name:area.name,href:area.match.href}))}/>
    </main>;
  }

  const matches=profiles.filter(p=>(p.area||"").toLowerCase()===loc.name.toLowerCase()||(p.county||"").toLowerCase()===loc.name.toLowerCase());
  return <main className="page-content location-page"><div className="breadcrumbs"><Link href="/">Home</Link> / {loc.name}</div><div className="eyebrow">AREA DIRECTORY</div><h1>{loc.name}</h1><p className="lead">Explore listings in {loc.name}, Kenya.</p><h2>Profiles in {loc.name}</h2>{matches.length?<ProfileGrid profiles={matches}/>:null}<LocationSeoSection location={loc.name} county={profiles.find(p=>(p.area||"").toLowerCase()===loc.name.toLowerCase())?.county} countyHref={counties.find(c=>c.name.toLowerCase()===String(profiles.find(p=>(p.area||"").toLowerCase()===loc.name.toLowerCase())?.county||"").toLowerCase())?.href}/><section className="location-content"><h2>Explore more locations</h2><div className="area-grid">{counties.slice(0,80).map(a=><Link className="area-chip" href={a.href} key={a.href}>{a.name}</Link>)}</div></section></main>;
}
