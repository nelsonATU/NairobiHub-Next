import Link from "next/link";
import { notFound } from "next/navigation";
import { counties, areas, profiles, agencies } from "../../data/site-data";
import ProfileGrid from "../../components/ProfileGrid";

const slugify = (value) => value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const nairobiAreas = ["CBD","Westlands","Parklands","Kilimani","Kileleshwa","Lavington","Karen","Lang'ata","Hurlingham","Eastleigh","South B","South C","Kasarani","Roysambu","Runda","Gigiri","Muthaiga","Spring Valley","Loresho","Ridgeways","Garden Estate","Embakasi","Donholm","Buruburu","Umoja","Kangemi","Dagoretti","Ngara","Pangani","Upper Hill"];

export function generateStaticParams() {
  return counties.map((county) => ({ county: slugify(county.name) }));
}
export async function generateMetadata({ params }) {
  const { county: countySlug } = await params;
  const county = counties.find((item) => slugify(item.name) === countySlug);
  if (!county) return { title: "County directory | NairobiHub" };
  return { title: `Escorts in ${county.name} | NairobiHub`, description: `Browse areas, agencies and independent profiles in ${county.name}, Kenya.` };
}
export default async function CountyDirectoryPage({ params }) {
  const { county: countySlug } = await params;
  const county = counties.find((item) => slugify(item.name) === countySlug);
  if (!county) notFound();

  const countyProfiles = profiles.filter((profile) => slugify(profile.county || "") === countySlug);
  const countyAgencies = agencies.filter((agency) => slugify(agency.county || "") === countySlug);
  const profileAreas = [...new Set(countyProfiles.map((profile) => profile.area).filter(Boolean))];
  const knownAreas = county.name === "Nairobi" ? nairobiAreas : profileAreas.length ? profileAreas : [county.name + " Town"];
  const countyAreaLinks = knownAreas.map((name) => {
    const match = areas.find((area) => area.name.toLowerCase() === name.toLowerCase());
    return { name, href: match?.href || `/areas/${slugify(name)}` };
  });

  return (
    <main className="directory-wrap county-directory-page">
      <section className="directory-section county-area-section">
        <div className="section-heading">
          <div><div className="eyebrow">EXPLORE LOCATIONS</div><h1>Areas in {county.name}</h1></div>
        </div>
        <div className="area-grid">
          {countyAreaLinks.map((area) => <Link className="area-chip" href={area.href} key={area.name}>{area.name}</Link>)}
        </div>
      </section>

      <section className="directory-section agency-section">
        <div className="section-heading">
          <div><div className="eyebrow">LOCAL AGENCIES</div><h2>Agencies in {county.name}</h2></div>
        </div>
        {countyAgencies.length ? (
          <div className="agency-grid">
            {countyAgencies.map((agency) => (
              <Link className="agency-card" href={agency.href} key={agency.id}>
                <div className="agency-mark">NH</div>
                <div><h3>{agency.name}</h3><p>{agency.area}, {agency.county}</p><small>View agency profiles →</small></div>
              </Link>
            ))}
          </div>
        ) : <p className="county-empty-state">There are currently no agencies listed in {county.name}.</p>}
      </section>

      <section className="directory-section county-escorts-section">
        <div className="section-heading">
          <div><div className="eyebrow">INDEPENDENT LISTINGS</div><h2>Escorts in {county.name}</h2></div>
        </div>
        {countyProfiles.length ? <ProfileGrid profiles={countyProfiles} county={county.name}/> : <p className="county-empty-state">There are currently no independent profiles listed in {county.name}.</p>}
      </section>
    </main>
  );
}
