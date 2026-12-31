import { notFound } from "next/navigation";
import ProfileGrid from "../../components/ProfileGrid";
import AgencyDirectory from "../../components/AgencyDirectory";
import CountyAreas from "../../components/CountyAreas";

const API_URL = "https://nairobihub-backend.vercel.app/api/v1";
const slugify = value => String(value || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function getCounties() {
  try {
    const response = await fetch(`${API_URL}/locations/counties`, { cache: "no-store" });
    if (!response.ok) return [];
    const payload = await response.json();
    return Array.isArray(payload?.counties) ? payload.counties : [];
  } catch {
    return [];
  }
}

export async function generateStaticParams() {
  const counties = await getCounties();
  return counties.map(county => ({ county: county.slug || slugify(county.name) }));
}

export async function generateMetadata({ params }) {
  const { county: countySlug } = await params;
  const counties = await getCounties();
  const county = counties.find(item => (item.slug || slugify(item.name)) === countySlug);
  if (!county) return { title: "County directory | NairobiHub" };
  return {
    title: `Directory in ${county.name} County | NairobiHub`,
    description: `Browse advertiser listings in ${county.name} County, Kenya. Explore its areas and local directory.`,
  };
}

export default async function CountyDirectoryPage({ params }) {
  const { county: countySlug } = await params;
  const counties = await getCounties();
  const county = counties.find(item => (item.slug || slugify(item.name)) === countySlug);
  if (!county) notFound();

  return <main className="directory-wrap county-directory-page">
    <header className="directory-intro">
      <p className="eyebrow">KENYA · COUNTY DIRECTORY</p>
      <h1>{county.name} County</h1>
      <p>Browse agency and independent listings in {county.name} County, and explore the areas served across the county.</p>
    </header>
    <CountyAreas countySlug={county.slug || countySlug} countyName={county.name}/>
    <section className="directory-section agency-section">
      <div className="section-heading"><div><div className="eyebrow">AGENCIES</div><h2>Agencies in {county.name} County</h2></div></div>
      <AgencyDirectory county={county.name}/>
    </section>
    <section className="directory-section county-escorts-section">
      <div className="section-heading"><div><div className="eyebrow">DIRECTORY LISTINGS</div><h2>Listings in {county.name} County</h2></div></div>
      <ProfileGrid county={county.name}/>
    </section>
  </main>;
}
