import Link from "next/link";
import { counties, areas } from "../data/site-data";

const popularAreaNames = [
  "Westlands", "Kilimani", "Kileleshwa", "Karen", "Lavington",
  "CBD", "Eastleigh", "Parklands", "Roysambu", "Kasarani",
  "Nyali", "Bamburi", "Mombasa CBD", "Nakuru Town", "Eldoret",
  "Thika", "Kitengela", "Ruiru"
];

const mainLinks = [
  { href: "/", label: "Browse directory" },
  { href: "/videos", label: "Videos" },
  { href: "/trending-short-nudes-and-sexy-videos-in-kenya", label: "Trending videos" },
  { href: "/favourites", label: "Favourites" },
  { href: "/advertise", label: "Advertise with us" },
  { href: "/model/apply", label: "Create a listing" },
  { href: "/signin", label: "Member sign in" },
];

export default function SiteFooter({ disclaimer }) {
  const areaLinks = popularAreaNames
    .map(name => areas.find(area => area.name.toLowerCase() === name.toLowerCase()))
    .filter(Boolean);

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand-row">
          <Link href="/" className="site-footer-brand" aria-label="NairobiHub home">
            NAIROBI<span>HUB</span>
          </Link>
          <p>Explore the Kenya directory by county, town and area.</p>
        </div>

        <div className="site-footer-columns">
          <section className="site-footer-column site-footer-counties">
            <h2>Browse by county</h2>
            <nav aria-label="Browse counties">
              {counties.map(county => (
                <Link href={county.href} key={county.href}>{county.name}</Link>
              ))}
            </nav>
          </section>

          <section className="site-footer-column">
            <h2>Popular locations</h2>
            <nav aria-label="Popular locations">
              {areaLinks.map(area => (
                <Link href={area.href} key={area.href}>{area.name}</Link>
              ))}
            </nav>
          </section>

          <section className="site-footer-column">
            <h2>Explore NairobiHub</h2>
            <nav aria-label="NairobiHub links">
              {mainLinks.map(item => (
                <Link href={item.href} key={item.href}>{item.label}</Link>
              ))}
            </nav>
          </section>

          <section className="site-footer-column site-footer-about">
            <h2>About this directory</h2>
            <p>
              NairobiHub is an advertising and information directory for adults.
              Browse public listings by location or learn how to advertise a profile.
            </p>
            <Link className="site-footer-cta" href="/advertise">Advertise on NairobiHub <span aria-hidden="true">→</span></Link>
          </section>
        </div>

        <div className="site-footer-disclaimer">{disclaimer}</div>
        <div className="site-footer-bottom">
          <span>© {new Date().getFullYear()} NairobiHub. All rights reserved.</span>
          <span>18+ only · Adults only · Respect, privacy and personal safety matter.</span>
        </div>
      </div>
    </footer>
  );
}
