import Link from "next/link";
import {areas,agencies} from "../data/site-data";
import ProfileGrid from "../components/ProfileGrid";

const featuredLocations=["westlands","kilimani","cbd","kileleshwa","karen","parklands","baba-dogo","nyali","mombasa-cbd","nairobi-cbd","nakuru-town","kisumu-cbd"];
const popularAreas=featuredLocations.map(slug=>areas.find(area=>area.href.endsWith(slug))).filter(Boolean);
const popularHrefs=new Set(popularAreas.map(area=>area.href));
const otherAreas=areas.filter(area=>!popularHrefs.has(area.href));

function ExploreDirectoryDivider(){return <div className="explore-tier-divider explore-agency-divider" aria-label="VIP Escorts and Call girls in Kenya"><span className="explore-tier-divider-kicker">VIP Escorts and Call girls in Kenya.</span><span className="explore-tier-divider-title">VIP ESCORTS AND CALL GIRLS ON NAIROBI HOT ESCORTS AND CALL GIRLS DIRECTORY</span></div>}

export default function Home(){return <main className="directory-wrap"><header className="directory-intro"><p className="eyebrow">NAIROBIHUB · KENYA</p><h1>Kenya’s adult advertising directory</h1><p>Browse independent profiles and agencies by location. Listings are provided by third-party advertisers.</p></header>
  <section id="directory" className="directory-section location-discovery-section">
    <div className="section-heading area-heading"><div><div className="eyebrow">KENYA DIRECTORY</div><h2>Popular locations</h2></div></div>
    <div className="area-grid">{popularAreas.map(area=><Link className="area-chip" href={area.href} key={area.href}>{area.name}</Link>)}</div>
    <details className="all-locations-disclosure"><summary>Browse all towns and areas <span>＋</span></summary><div className="area-grid">{otherAreas.map(area=><Link className="area-chip" href={area.href} key={area.href}>{area.name}</Link>)}</div></details>
  </section>
  <section className="directory-section agency-section"><div className="agency-grid">{agencies.map(agency=><Link className="agency-card" href={agency.href} key={agency.id}><div className="agency-mark">NH</div><div><h3>{agency.name}</h3><p>{agency.area}, {agency.county}</p><small>View agency profiles →</small></div></Link>)}</div></section>
  <ExploreDirectoryDivider/>
  <section className="directory-section"><ProfileGrid profiles={profiles}/></section>
  <section id="safety" className="safety-panel"><h2>Browse responsibly</h2><p>NairobiHub is an adults-only directory. Verify information independently, protect your personal details and meet in safe public settings.</p></section>
</main>}
