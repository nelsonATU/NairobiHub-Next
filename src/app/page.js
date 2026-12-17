import ListingCard from "@/components/ListingCard";
const listings = [
  {title:"Featured Nairobi profile",area:"Westlands, Nairobi",description:"A sample listing preview. Profile information is demonstration content.",slug:"featured-nairobi-profile"},
  {title:"Nairobi city profile",area:"Kilimani, Nairobi",description:"Explore profile details, availability and media in one place.",slug:"nairobi-city-profile"},
  {title:"Discover local profiles",area:"Kileleshwa, Nairobi",description:"Browse the latest sample profiles from Nairobi.",slug:"discover-local-profiles"}
];
export default function Home() {
  return <div className="page-wrap"><section className="hero"><span className="eyebrow">DISCOVER NAIROBI</span><h1>Your city.<br/><em>Your discovery.</em></h1><p>Explore profiles, videos and trending content from across Nairobi.</p><div className="hero-actions"><a className="button primary" href="/videos">Explore videos</a><a className="button outline" href="/model/apply">Join model program</a></div><div className="hero-note">18+ ONLY · Respectful, responsible discovery</div></section><section className="section"><div className="section-heading"><div><span className="eyebrow">EXPLORE</span><h2>Featured profiles</h2></div><a href="/trending-short-nudes-and-sexy-videos-in-kenya" className="text-link">View trending →</a></div><div className="listing-grid">{listings.map(x=><ListingCard key={x.slug} {...x}/>)}</div></section></div>;
}