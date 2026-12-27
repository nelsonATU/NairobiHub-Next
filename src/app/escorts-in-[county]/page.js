import { notFound } from "next/navigation";
import { counties } from "../../data/site-data";
import ProfileGrid from "../../components/ProfileGrid";
import AgencyDirectory from "../../components/AgencyDirectory";

const slugify = value => value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function generateStaticParams() {
  return counties.map(county => ({ county: slugify(county.name) }));
}

export async function generateMetadata({ params }) {
  const { county: countySlug } = await params;
  const county = counties.find(item => slugify(item.name) === countySlug);
  if (!county) return { title: "County directory | NairobiHub" };
  return {
    title: `Directory in ${county.name} County | NairobiHub`,
    description: `Browse advertiser listings in ${county.name} County, Kenya. Filter by sub-county and area.`,
  };
}

export default async function CountyDirectoryPage({ params }) {
  const { county: countySlug } = await params;
  const county = counties.find(item => slugify(item.name) === countySlug);
  if (!county) notFound();

  return <main className="directory-wrap county-directory-page">
    <header className="directory-intro">
      <p className="eyebrow">KENYA · COUNTY DIRECTORY</p>
      <h1>{county.name} County</h1>
      <p>Browse database-backed agency and independent listings in {county.name} County. Narrow the directory by sub-county and area where listing location data is available.</p>
    </header>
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
