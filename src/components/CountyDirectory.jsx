import Link from "next/link";
import { counties } from "@/data/site-data";

export default function CountyDirectory() {
  return <section id="counties" className="directory-section location-discovery-section">
    <div className="section-heading area-heading">
      <div><div className="eyebrow">KENYA · 47 COUNTIES</div><h2>Browse by county</h2>
      <p>Choose a county first, then narrow your search by sub-county and area.</p></div>
    </div>
    <nav className="area-grid county-grid" aria-label="Browse all 47 counties">
      {counties.map(county => <Link className="area-chip county-chip" href={county.href} key={county.name}>{county.name}</Link>)}
    </nav>
  </section>;
}
