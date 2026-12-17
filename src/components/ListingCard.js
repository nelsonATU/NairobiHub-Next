import Link from "next/link";
export default function ListingCard({ title, area, description, slug }) {
  return <Link href={`/${slug}`} className="listing-card"><div className="listing-art"><span>NH</span></div><div className="listing-copy"><span className="eyebrow">{area}</span><h3>{title}</h3><p>{description}</p><span className="text-link">View profile →</span></div></Link>;
}