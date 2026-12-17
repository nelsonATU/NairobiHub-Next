import Link from "next/link";
import {notFound} from "next/navigation";
import {profiles} from "../../../data/site-data";

export function generateStaticParams(){return profiles.map(profile=>({slug:profile.id}));}

function InfoItem({label,value}) {
  return <div className="nh-info-item"><span>{label}</span><strong>{value || "Not provided"}</strong></div>;
}

export default async function ProfileDetail({params}) {
  const {slug}=await params;
  const p=profiles.find(item=>item.id===slug);
  if(!p)notFound();

  const images=Array.isArray(p.gallery)&&p.gallery.length ? p.gallery : [p.image].filter(Boolean);
  const videos=Array.isArray(p.videos)?p.videos:[];
  const phone=String(p.phone||"").replace(/[^+\d]/g,"");
  const nearby=Array.isArray(p.nearbyAreas)?p.nearbyAreas:[];
  const services=Array.isArray(p.services)?p.services:[];
  const days=Array.isArray(p.availableDays)?p.availableDays:[];

  return <main className="detail-shell nh-profile-page">
    <Link className="back" href="/">← Back to directory</Link>

    <section className="nh-profile-intro">
      <div className="nh-profile-photo">
        {p.image ? <img src={p.image} alt={p.name + " profile"}/> : <div className="nh-no-profile-photo">Profile image not available</div>}
      </div>
      <div className="nh-profile-intro-copy">
        <span className="eyebrow">ESCORT PROFILE</span>
        <h1>{p.name}{p.age ? ", "+p.age : ""}</h1>
        {phone ? <a className="nh-profile-phone" href={"tel:"+phone}>{p.phone}</a> : <span className="nh-profile-phone nh-no-phone">Phone number not provided</span>}
        <p>{p.description || "No short description has been provided for this profile."}</p>
        <div className="nh-profile-location">{[p.area,p.county].filter(Boolean).join(", ")}</div>
      </div>
    </section>

    <section className="nh-profile-section nh-media-section">
      <div className="nh-section-title"><span className="eyebrow">PHOTOS & VIDEOS</span><h2>Media</h2></div>
      {images.length || videos.length ? <div className="nh-media-grid">
        {images.map((src,index)=><figure className="nh-media-item nh-photo-item" key={"photo-"+index}>
          <img src={src} alt={p.name+" photo "+(index+1)} loading={index>0?"lazy":"eager"}/>
        </figure>)}
        {videos.map((video,index)=>{
          const src=typeof video==="string"?video:video.url;
          const poster=typeof video==="string"?"":video.thumbnail;
          return src ? <figure className="nh-media-item nh-video-item" key={"video-"+index}>
            <video controls playsInline preload="metadata" poster={poster||undefined}><source src={src}/></video>
            <figcaption>{(typeof video==="object"&&video.title)||"Video "+(index+1)}</figcaption>
          </figure> : null;
        })}
      </div> : <p className="nh-empty-media">No photos or videos have been added to this profile yet.</p>}
    </section>

    <section className="nh-profile-section nh-information-section">
      <div className="nh-section-title"><span className="eyebrow">PROFILE INFORMATION</span><h2>Information</h2></div>
      <div className="nh-information-grid">
        <InfoItem label="Gender" value={p.gender}/>
        <InfoItem label="Age" value={p.age ? String(p.age) : ""}/>
        <InfoItem label="Height" value={p.height}/>
        <InfoItem label="Weight" value={p.weight}/>
        <InfoItem label="Nationality" value={p.nationality}/>
      </div>

      <div className="nh-information-block">
        <h3>Services</h3>
        {services.length ? <div className="nh-tag-list">{services.map((item,index)=><span key={index}>{item}</span>)}</div> : <p>Service information has not been provided.</p>}
      </div>

      <div className="nh-information-block">
        <h3>Nearby areas</h3>
        {nearby.length ? <div className="nh-tag-list">{nearby.map((item,index)=><span key={index}>{item}</span>)}</div> : <p>Nearby areas have not been provided.</p>}
      </div>

      <div className="nh-information-block">
        <h3>Working days</h3>
        {days.length ? <div className="nh-tag-list">{days.map((item,index)=><span key={index}>{item}</span>)}</div> : <p>Working days have not been provided.</p>}
      </div>
    </section>

    <section className="nh-site-disclaimer">
      <h2>Site disclaimer</h2>
      <p>NairobiHub is an adults-only directory. Profile details, contact information and media are supplied by profile owners or advertisers and are not independently guaranteed by NairobiHub. Verify information before relying on it, respect consent and privacy, and comply with applicable laws. Do not send money or share sensitive personal information with unverified contacts. Report content that appears false, non-consensual or otherwise inappropriate.</p>
    </section>
  </main>;
}
