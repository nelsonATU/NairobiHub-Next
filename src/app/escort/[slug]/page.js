import Link from "next/link";
import {notFound} from "next/navigation";
import {profiles, agencies, counties} from "../../../data/site-data";

export function generateStaticParams(){return profiles.map(profile=>({slug:profile.id}));}

function DetailValue({label,value}) {
  return <div className="detail-fact"><span>{label}</span><strong>{value || "Not provided"}</strong></div>;
}

export default async function ProfileDetail({params}) {
  const {slug}=await params;
  const p=profiles.find(item=>item.id===slug);
  if(!p)notFound();

  const gallery=Array.isArray(p.gallery)&&p.gallery.length ? p.gallery : [p.image].filter(Boolean);
  const services=Array.isArray(p.services)?p.services:[];
  const days=Array.isArray(p.availableDays)?p.availableDays:[];
  const reviews=Array.isArray(p.reviews)?p.reviews:[];
  const agency=agencies.find(item=>item.id===p.agencyId);
  const countyLink=counties.find(item=>item.name.toLowerCase()===String(p.county||"").toLowerCase());
  const phone=String(p.phone||"").replace(/[^+\d]/g,"");
  const whatsapp=phone.replace(/\D/g,"");

  return <main className="detail-shell eros-detail">
    <div className="detail-breadcrumb"><Link href="/">Directory</Link><span>/</span><span>{p.county}</span><span>/</span><span>{p.name}</span></div>
    <Link className="back" href="/">← Back to directory</Link>
    <section className="detail-hero">
      <div className="detail-gallery">
        <div className="detail-main-photo">
          {gallery[0] ? <img src={gallery[0]} alt={p.name + " profile photo"}/> : <div className="detail-no-photo">No profile photo</div>}
          <span className={"tier-tag tier-" + String(p.tier||"regular").toLowerCase()}>{p.tier||"REGULAR"}</span>
          <span className="gallery-counter">{gallery.length} {gallery.length===1?"photo":"photos"}</span>
        </div>
        {gallery.length>1&&<div className="detail-thumbnails">{gallery.slice(1,7).map((src,index)=><div className="detail-thumb" key={src+index}><img src={src} alt={p.name + " gallery photo " + (index+2)}/></div>)}</div>}
      </div>
      <div className="detail-summary-panel">
        <div className="eyebrow">PROFILE DETAILS</div>
        <h1>{p.name}{p.age?", "+p.age:""}</h1>
        <p className="detail-location">⌖ {p.area}, {p.county}</p>
        <p className="detail-description">{p.description||"Profile information has not been added yet."}</p>
        <div className="detail-meta-pills"><span>{p.category||"Profile"}</span><span>{p.tier||"Regular"}</span>{p.verified&&<span className="verified-pill">Verified</span>}</div>
        <div className="detail-contact-actions">
          {phone&&<a className="button primary" href={"tel:"+phone}>Call</a>}
          {whatsapp&&<a className="button whatsapp-button" href={"https://wa.me/"+whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>}
          {!phone&&<span className="contact-unavailable">Contact details have not been provided.</span>}
        </div>
        {agency&&<div className="agency-attribution"><span>Listed by</span><Link href={agency.href}>{agency.name} ↗</Link></div>}
        {p.agencyName&&!agency&&<div className="agency-attribution"><span>Listed by</span><strong>{p.agencyName}</strong></div>}
      </div>
    </section>
    <div className="detail-columns">
      <div className="detail-main-column">
        <section className="detail-section eros-detail-section"><div className="detail-section-heading"><div><span className="eyebrow">THE PROFILE</span><h2>About {p.name}</h2></div></div><p>{p.about||p.description||"No additional profile description has been provided."}</p></section>
        <section className="detail-section eros-detail-section"><div className="detail-section-heading"><div><span className="eyebrow">PROFILE INFORMATION</span><h2>At a glance</h2></div></div><div className="detail-facts-grid">
          <DetailValue label="Age" value={p.age?String(p.age):""}/><DetailValue label="Gender" value={p.gender}/><DetailValue label="Height" value={p.height}/><DetailValue label="Category" value={p.category}/><DetailValue label="Location" value={p.area+", "+p.county}/><DetailValue label="Profile type" value={p.agencyName||(agency?agency.name:"Independent")}/>
        </div></section>
        <section className="detail-section eros-detail-section"><div className="detail-section-heading"><div><span className="eyebrow">LISTED SERVICES</span><h2>Services and details</h2></div></div>{services.length?<div className="detail-service-list">{services.map((service,index)=><span key={index}>{service}</span>)}</div>:<p>Service information has not been provided.</p>}</section>
        <section className="detail-section eros-detail-section"><div className="detail-section-heading"><div><span className="eyebrow">EXPLORE THE AREA</span><h2>Nearby areas</h2></div></div><p>Browse other listings and locations in {p.county}.</p>{countyLink&&<Link className="text-link" href={countyLink.href}>Explore {p.county} profiles →</Link>}</section>
        <section className="detail-section eros-detail-section"><div className="detail-section-heading"><div><span className="eyebrow">SCHEDULE</span><h2>Availability</h2></div></div>{days.length?<div className="detail-service-list">{days.map((day,index)=><span key={index}>{day}</span>)}</div>:<p>Availability details have not been provided.</p>}</section>
        <section className="detail-section eros-detail-section"><div className="detail-section-heading"><div><span className="eyebrow">COMMUNITY FEEDBACK</span><h2>Reviews</h2></div></div>{reviews.length?<div className="detail-reviews">{reviews.map((review,index)=><article className="detail-review" key={index}><strong>{review.author||"Visitor"}</strong><p>{review.comment||review.text}</p>{review.date&&<small>{review.date}</small>}</article>)}</div>:<p>No reviews have been published for this profile yet.</p>}</section>
      </div>
      <aside className="detail-sidebar">
        <section className="detail-contact-card"><span className="eyebrow">CONTACT</span><h2>Contact {p.name}</h2><p>Use the available contact options to reach this profile directly.</p>{phone?<><a className="button primary full-button" href={"tel:"+phone}>Call profile</a><a className="button whatsapp-button full-button" href={"https://wa.me/"+whatsapp} target="_blank" rel="noreferrer">Message on WhatsApp</a></>:<div className="contact-unavailable">No public phone number is listed.</div>}</section>
        <section className="detail-safety-card"><h3>Stay safe</h3><p>Verify profile details independently, protect personal information, and report suspicious or misleading listings.</p><span className="report-note">Report this profile if its information appears misleading or unsafe.</span></section>
        {agency&&<section className="detail-agency-card"><span className="eyebrow">AGENCY PROFILE</span><h3>{agency.name}</h3><p>{agency.area}, {agency.county}</p><Link href={agency.href}>View agency profiles →</Link></section>}
      </aside>
    </div>
    <div className="disclaimer">NairobiHub is an adults-only directory. Profile information is user-submitted and should be independently verified. Respect consent, privacy and local laws. Never share financial or identity information with unverified contacts.</div>
  </main>;
}
