import Link from "next/link";
import {notFound} from "next/navigation";
import {profiles} from "../../../data/site-data";

export function generateStaticParams(){return profiles.map(profile=>({slug:profile.id}));}

function DetailRow({label,value}) {
  return <div className="nh-detail-row"><strong>{label}</strong><span>{value || "Not provided"}</span></div>;
}

function TagSection({title,items,emptyText}) {
  const values=Array.isArray(items)?items.filter(Boolean):[];
  return <div className="nh-detail-tag-section">
    <h3>{title}</h3>
    {values.length ? <div className="nh-detail-tags">{values.map((item,index)=><span key={index}>{item}</span>)}</div> : <p className="nh-detail-empty">{emptyText || "Not provided"}</p>}
  </div>;
}

export default async function ProfileDetail({params}) {
  const {slug}=await params;
  const p=profiles.find(item=>item.id===slug);
  if(!p)notFound();

  const photos=Array.isArray(p.gallery)&&p.gallery.length?[...p.gallery]:[p.image].filter(Boolean);
  const videos=Array.isArray(p.videos)?p.videos:[];
  const phone=String(p.phone||"").replace(/[^+\\d]/g,"");
  const whatsapp=phone?phone.replace(/^0/,"254").replace(/^\\+/,""):"";
  const location=[p.area,p.county].filter(Boolean).join(", ");

  return <main className="detail-shell nh-reference-profile">
    <Link className="back" href="/">← Back to directory</Link>

    <section className="nh-reference-media" aria-label="Profile photos and videos">
      <div className="nh-reference-photo-grid">
        {photos.length?photos.map((src,index)=><figure key={"photo-"+index}><img src={src} alt={p.name+" profile photo "+(index+1)} loading={index?"lazy":"eager"}/></figure>):<p>No photos uploaded yet.</p>}
      </div>
      <div className="nh-reference-video-box">
        {videos.length?videos.map((video,index)=>{
          const src=typeof video==="string"?video:video.url;
          return src?<video key={"video-"+index} controls playsInline preload="metadata" poster={typeof video==="object"?video.thumbnail:undefined}><source src={src}/></video>:null;
        }):<p>No videos uploaded yet.</p>}
      </div>
    </section>

    <section className="nh-reference-contact">
      <h1>Name: <span>{p.name}</span></h1>
      <p className="nh-reference-phone">Phone: {p.phone?<a href={"tel:"+phone}>{p.phone}</a>:"Not provided"}</p>
      {p.description&&<p className="nh-reference-description">{p.description}</p>}
      {location&&<p className="nh-reference-location">{location}</p>}
      {phone&&<div className="nh-reference-actions">
        <a className="nh-call-button" href={"tel:"+phone}>CALL {p.name.toUpperCase()}</a>
        <a className="nh-chat-button" href={"https://wa.me/"+whatsapp} target="_blank" rel="noreferrer">▣　Chat with {p.name}</a>
      </div>}
    </section>

    <section className="nh-reference-information" aria-label="Profile information">
      <div className="nh-information-card-heading"><span>PROFILE DETAILS</span><h2>Information</h2></div>
      <DetailRow label="Gender" value={p.gender}/>
      <DetailRow label="Sexual Orientation" value={p.sexualOrientation}/>
      <DetailRow label="Age" value={p.age}/>
      <DetailRow label="Height" value={p.height}/>
      <DetailRow label="Weight" value={p.weight}/>
      <DetailRow label="Nationality" value={p.nationality}/>
      <DetailRow label="County" value={p.county}/>
      <DetailRow label="City / Town" value={p.area}/>
      <DetailRow label="Working hours" value={p.workingHours}/>
      <TagSection title="Services" items={p.services} emptyText="Service details have not been provided."/>
      <TagSection title="Nearby areas" items={p.nearbyAreas} emptyText="Nearby areas have not been provided."/>
      <TagSection title="Working days" items={p.availableDays} emptyText="Working days have not been provided."/>
    </section>

    <section className="nh-site-disclaimer">
      <h2>Site disclaimer</h2>
      <p>NairobiHub is an adults-only directory. Profile details, contact information and media are supplied by profile owners or advertisers and are not independently guaranteed by NairobiHub. Verify information before relying on it, respect consent and privacy, and comply with applicable laws. Do not send money or share sensitive personal information with unverified contacts. Report content that appears false, non-consensual or otherwise inappropriate.</p>
    </section>
  </main>;
}
