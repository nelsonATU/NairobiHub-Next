import Link from "next/link";
import {agencies} from "../../../data/site-data";
export function generateStaticParams(){return agencies.map(agency=>({slug:agency.id}));}
export default async function AgencyPage({params}){
  const {slug}=await params;
  const agency=agencies.find(item=>item.id===slug);
  if(!agency)return <main className="page-content"><h1>Agency not found</h1><Link className="text-link" href="/">Back to directory</Link></main>;
  return <main className="page-content">
    <Link className="back" href="/">← Back to directory</Link>
    <div className="eyebrow">FEATURED PARTNER</div>
    <h1>{agency.name}</h1>
    <p className="lead">{agency.area}, {agency.county}</p>
    <section className="location-content"><h2>Agency profiles</h2><div className="empty-state"><h2>No profiles published yet</h2><p>Profiles associated with this agency will appear here when they are added.</p></div></section>
  </main>;
}
