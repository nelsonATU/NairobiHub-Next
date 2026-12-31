import Link from "next/link";
import { notFound } from "next/navigation";
import ProfileGrid from "../../components/ProfileGrid";
import AgencyDirectory from "../../components/AgencyDirectory";

const API_URL = "https://nairobihub-backend.vercel.app/api/v1";
const toRouteSlug = value => "escorts-in-" + String(value || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function fetchJson(path) {
  try {
    const response = await fetch(API_URL + path, { next: { revalidate: 300 } });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

async function getLocationData() {
  const payload = await fetchJson("/locations/counties");
  const counties = Array.isArray(payload?.counties) ? payload.counties : [];
  const areaGroups = await Promise.all(counties.map(async county => {
    const result = await fetchJson("/locations/areas?county=" + encodeURIComponent(county.slug));
    return (Array.isArray(result?.areas) ? result.areas : []).map(area => ({ ...area, county }));
  }));
  return { counties, areas: areaGroups.flat() };
}

export async function generateStaticParams() {
  const { counties, areas } = await getLocationData();
  return [...counties, ...areas].map(item => ({ slug: toRouteSlug(item.name) }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { counties, areas } = await getLocationData();
  const location = [...counties, ...areas].find(item => toRouteSlug(item.name) === slug);
  if (!location) return { title: "Kenya location directory | NairobiHub" };
  const isCounty = counties.some(item => item.id === location.id);
  const title = isCounty
    ? `Directory in ${location.name} County, Kenya | NairobiHub`
    : `Directory in ${location.name}, ${location.county?.name || "Kenya"} | NairobiHub`;
  return {
    title,
    description: isCounty
      ? `Browse the directory in ${location.name} County, Kenya. Explore areas and local listings.`
      : `Explore the directory in ${location.name}, ${location.county?.name || "Kenya"}.`,
    alternates: { canonical: `https://nairobihub2-iota.vercel.app/${slug}` },
  };
}

function Breadcrumbs({ county, location }) {
  return <nav className="location-breadcrumbs" aria-label="Breadcrumb">
    <Link href="/">Home</Link><span aria-hidden="true">/</span>
    {county ? <><Link href={toRouteSlug(county.name)}>{county.name}</Link><span aria-hidden="true">/</span></> : null}
    <span aria-current="page">{location.name}</span>
  </nav>;
}

function LocationFaq({ location }) {
  return <section className="location-faq" aria-labelledby="location-faq-heading">
    <h2 id="location-faq-heading">Frequently asked questions about {location}</h2>
    <details open><summary>Why are there no listings in {location} yet?</summary><p>There are currently no published listings available for this location. New listings may appear as advertisers create profiles and complete the approval and subscription requirements.</p></details>
    <details open><summary>How can I create a listing in {location}?</summary><p>Eligible advertisers can register on NairobiHub, create a profile, choose a subscription plan and submit the listing for review.</p></details>
    <details open><summary>Are listings available immediately after registration?</summary><p>Submitted profiles must meet NairobiHub's publication requirements before appearing in the public directory.</p></details>
  </section>;
}

export default async function LocationPage({ params }) {
  const { slug } = await params;
  const { counties, areas } = await getLocationData();
  const county = counties.find(item => toRouteSlug(item.name) === slug);
  const area = areas.find(item => toRouteSlug(item.name) === slug);
  if (!county && !area) notFound();

  if (county) {
    return <main className="directory-wrap county-directory-page">
      <Breadcrumbs location={county}/>
      <header className="directory-intro"><p className="eyebrow">KENYA · COUNTY DIRECTORY</p><h1>{county.name} County</h1><p>Explore areas and directory listings in {county.name} County, Kenya.</p></header>
      <section className="directory-section county-area-section">
        <div className="section-heading"><div><div className="eyebrow">EXPLORE {county.name.toUpperCase()}</div><h2>Areas in {county.name} County</h2><p className="county-directory-hint">Select an area to open its directory.</p></div></div>
        <div className="area-grid county-area-grid">{areas.filter(item => item.county.id === county.id).map(item => <Link className="area-chip" href={toRouteSlug(item.name)} key={item.id}>{item.name}<span aria-hidden="true">→</span></Link>)}</div>
      </section>
      <section className="directory-section agency-section"><div className="section-heading"><div><div className="eyebrow">LOCAL AGENCIES</div><h2>Agencies in {county.name} County</h2></div></div><AgencyDirectory county={county.name}/></section>
      <section className="directory-section county-escorts-section"><div className="section-heading"><div><div className="eyebrow">DIRECTORY LISTINGS</div><h2>Listings in {county.name} County</h2></div></div><ProfileGrid county={county.name}/></section>
      {!areas.some(item => item.county.id === county.id) ? <LocationFaq location={county.name + " County"}/> : null}
    </main>;
  }

  const parentCounty = area.county;
  const siblings = areas.filter(item => item.county.id === parentCounty.id && item.id !== area.id);
  return <main className="directory-wrap location-page">
    <Breadcrumbs county={parentCounty} location={area}/>
    <header className="directory-intro"><p className="eyebrow">AREA DIRECTORY · {parentCounty.name.toUpperCase()} COUNTY</p><h1>Directory in {area.name}</h1><p>Explore listings in {area.name}, {parentCounty.name} County, Kenya.</p></header>
    <section className="directory-section county-escorts-section"><div className="section-heading"><div><div className="eyebrow">LOCAL LISTINGS</div><h2>Listings in {area.name}</h2></div></div><ProfileGrid county={parentCounty.name} area={area.name}/></section>
    <section className="directory-section location-nearby-section"><div className="section-heading"><div><div className="eyebrow">KEEP EXPLORING</div><h2>More areas in {parentCounty.name} County</h2></div><Link className="location-parent-link" href={toRouteSlug(parentCounty.name)}>View county <span aria-hidden="true">→</span></Link></div><div className="area-grid">{siblings.map(item => <Link className="area-chip" href={toRouteSlug(item.name)} key={item.id}>{item.name}<span aria-hidden="true">→</span></Link>)}</div></section>
    <LocationFaq location={area.name}/>
  </main>;
}
