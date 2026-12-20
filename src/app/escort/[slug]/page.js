import Link from "next/link";
import {notFound} from "next/navigation";
import {profiles} from "../../../data/site-data";
import ProfileDetailTabs from "../../../components/ProfileDetailTabs";

export function generateStaticParams(){return profiles.map(profile=>({slug:profile.id}));}

export default async function ProfileDetail({params}) {
  const {slug}=await params;
  const p=profiles.find(item=>item.id===slug);
  if(!p)notFound();

  const photos=Array.isArray(p.gallery)&&p.gallery.length?[...p.gallery]:[p.image].filter(Boolean);
  const phone=String(p.phone||"").replace(/[^+\d]/g,"");
  const whatsapp=phone?phone.replace(/^0/,"254").replace(/^\+/,""):"";
  const location=[p.area,p.county].filter(Boolean).join(", ");
  const videos=Array.isArray(p.videos)?p.videos:[];

  return <main className="detail-shell nh-reference-profile">
    <Link className="back" href="/">← Back to directory</Link>
    <section className="nh-profile-intro">
      <div className="nh-profile-photo">
        {p.image?<img src={p.image} alt={p.name+" profile photo"}/>:<div className="nh-no-profile-photo">No profile photo</div>}
      </div>
      <div className="nh-profile-intro-copy">
        <h1>{p.name}</h1>
        {p.description&&<p className="nh-reference-description">{p.description}</p>}
        <p className="nh-profile-favorites" aria-label={`${Number(p.favoritesCount ?? p.favouritesCount ?? p.favoriteCount ?? p.favouriteCount ?? 0).toLocaleString()} favourites`} title="Added to favourites"><span aria-hidden="true">♥</span><span>{Number(p.favoritesCount ?? p.favouritesCount ?? p.favoriteCount ?? p.favouriteCount ?? 0).toLocaleString()}</span></p>
        <p className="nh-reference-phone">{p.phone?<a href={"tel:"+phone}>{p.phone}</a>:"Phone not provided"}</p>
        {location&&<p className="nh-profile-location">⌖ {location}</p>}
        {phone&&<div className="nh-reference-actions">
          <a className="nh-call-button" href={"tel:"+phone}>CALL {p.name.toUpperCase()}</a>
          <a className="nh-chat-button" href={"https://wa.me/"+whatsapp} target="_blank" rel="noreferrer">Chat with {p.name}</a>
        </div>}
      </div>
    </section>
    <ProfileDetailTabs profile={p} photos={photos} videos={videos}/>
  </main>;
}
