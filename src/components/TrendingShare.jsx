"use client";
import {MessageCircle,Share2} from "lucide-react";

export default function TrendingShare({title}){
  function shareToWhatsApp(){
    const url=window.location.href;
    const text=title+" "+url;
    window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank","noopener,noreferrer");
  }
  function shareToX(){
    const url=window.location.href;
    const text=title;
    window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent(text)+"&url="+encodeURIComponent(url),"_blank","noopener,noreferrer");
  }
  return <section className="nh-trending-share" aria-label="Share this post">
    <div className="nh-trending-share-heading"><Share2 size={17}/><div><b>Share this post</b><span>Share this story with your community</span></div></div>
    <div className="nh-trending-share-actions">
      <button type="button" className="nh-share-whatsapp" onClick={shareToWhatsApp}><MessageCircle size={17}/> WhatsApp</button>
      <button type="button" className="nh-share-x" onClick={shareToX}><span className="nh-x-mark" aria-hidden="true">𝕏</span> Share on X</button>
    </div>
  </section>;
}
