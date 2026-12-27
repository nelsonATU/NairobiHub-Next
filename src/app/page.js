import AgencyDirectory from "../components/AgencyDirectory";
import CountyDirectory from "../components/CountyDirectory";
import ProfileGrid from "../components/ProfileGrid";

function ExploreDirectoryDivider(){return <div className="explore-tier-divider explore-agency-divider" aria-label="VIP Escorts and Call girls in Kenya"><span className="explore-tier-divider-kicker">VIP Escorts and Call girls in Kenya.</span><span className="explore-tier-divider-title">VIP ESCORTS AND CALL GIRLS ON NAIROBI HOT ESCORTS AND CALL GIRLS DIRECTORY</span></div>}

export default function Home(){return <main className="directory-wrap">
  <header className="directory-intro"><p className="eyebrow">NAIROBIHUB · KENYA</p><h1>Kenya’s adult advertising directory</h1><p>Browse independent profiles and agencies by county, sub-county and area. Listings are provided by third-party advertisers.</p></header>
  <CountyDirectory/>
  <AgencyDirectory/>
  <ExploreDirectoryDivider/>
  <section className="directory-section"><ProfileGrid/></section>
  <section id="safety" className="safety-panel"><h2>Browse responsibly</h2><p>NairobiHub is an adults-only directory. Verify information independently, protect your personal details and meet in safe public settings.</p></section>
</main>}
