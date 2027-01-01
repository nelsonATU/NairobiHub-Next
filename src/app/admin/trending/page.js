"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { upload } from "@vercel/blob/client";
import { apiRequest } from "@/lib/api";
import {RichTextEditor} from "@/components/RichTextEditor";
import "../../trending-short-nudes-and-sexy-videos-in-kenya/trending.css";
const empty={type:"ARTICLE",title:"",slug:"",description:"",content:"",category:"",tags:"",priority:"0",isFeatured:false,videoUrl:"",imageUrls:[],thumbnailUrl:"",media:[]};
export default function AdminTrendingPage(){
 const [user,setUser]=useState(null),[items,setItems]=useState([]),[form,setForm]=useState(empty),[editId,setEditId]=useState("");
 const [loading,setLoading]=useState(true),[busy,setBusy]=useState(""),[uploadProgress,setUploadProgress]=useState(0),[uploadLabel,setUploadLabel]=useState(""),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const mediaRef=useRef(null),thumbRef=useRef(null);
 async function load(){const data=await apiRequest("/v1/trending/admin");setItems(Array.isArray(data)?data:[]);}
 useEffect(()=>{let live=true;(async()=>{try{const me=await apiRequest("/v1/auth/me");if(me.user?.role!=="SUPER_ADMIN"){window.location.replace("/");return;}if(!live)return;setUser(me.user);const data=await apiRequest("/v1/trending/admin");if(live)setItems(Array.isArray(data)?data:[]);}catch(e){if(live)setError(e.message||"Unable to load trending posts.");}finally{if(live)setLoading(false);}})();return()=>{live=false;};},[]);
 const set=(k,v)=>setForm(old=>({...old,[k]:v}));
 async function compressImage(file){
  if(!file.type.startsWith("image/"))return file;
  const objectUrl=URL.createObjectURL(file);
  try{return await new Promise((resolve,reject)=>{
   const img=new Image();img.onload=()=>{try{const max=2400,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Image compressor is unavailable.");ctx.drawImage(img,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{if(!blob){reject(new Error("Could not compress this image."));return;}const name=file.name.replace(/\\.[^.]+$/,"")+".webp";resolve(new File([blob],name,{type:"image/webp",lastModified:Date.now()}));},"image/webp",0.82);}catch(error){reject(error);}};img.onerror=()=>reject(new Error("Could not read this image for compression."));img.src=objectUrl;
  });}finally{URL.revokeObjectURL(objectUrl);}
 }
 async function generateVideoThumbnail(file){
  const objectUrl=URL.createObjectURL(file);
  try{return await new Promise((resolve,reject)=>{
   const video=document.createElement("video");video.preload="metadata";video.muted=true;video.playsInline=true;video.src=objectUrl;
   const cleanup=()=>{video.removeAttribute("src");video.load();};
   video.onerror=()=>{cleanup();reject(new Error("Could not read this video to generate its thumbnail."));};
   video.onloadedmetadata=()=>{const seekTo=Math.min(1,Math.max(0,(video.duration||1)*0.1));if(!Number.isFinite(video.duration)||video.duration===0){cleanup();reject(new Error("This video has no readable duration."));return;}video.currentTime=seekTo;};
   video.onseeked=()=>{try{const scale=Math.min(1,640/Math.max(video.videoWidth,video.videoHeight));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(video.videoWidth*scale));canvas.height=Math.max(1,Math.round(video.videoHeight*scale));const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Thumbnail canvas is unavailable.");ctx.drawImage(video,0,0,canvas.width,canvas.height);canvas.toBlob(blob=>{cleanup();if(!blob){reject(new Error("Could not create a video thumbnail."));return;}resolve(new File([blob],file.name.replace(/\\.[^.]+$/,"")+"-thumbnail.jpg",{type:"image/jpeg"}));},"image/jpeg",0.82);}catch(error){cleanup();reject(error);}};
  });}finally{URL.revokeObjectURL(objectUrl);}
 }
 async function uploadFile(file,kind,onProgress){
  const safe=file.name.toLowerCase().replace(/[^a-z0-9._-]+/g,"-");
  return upload("trending/"+user.id+"/"+kind+"/"+Date.now()+"-"+safe,file,{access:"public",handleUploadUrl:"/api/trending-upload",clientPayload:JSON.stringify({kind}),onUploadProgress:event=>onProgress(Math.round(event.percentage??(event.total?event.loaded/event.total*100:0)))});
 }
 async function doUpload(file){
  if(!file)return;const isVideo=file.type.startsWith("video/");const allowed=isVideo?["video/mp4","video/webm","video/quicktime"]:["image/jpeg","image/png","image/webp"];
  if(!allowed.includes(file.type)){setError("Use MP4, WebM, MOV, JPG, PNG or WebP files.");return;}if(file.size>(isVideo?200:5)*1024*1024){setError(isVideo?"Video maximum size is 200 MB.":"Images maximum size is 5 MB each.");return;}
  const kind=isVideo?"video":"image";setBusy("upload");setUploadProgress(0);setUploadLabel("Uploading "+file.name);setError("");setNotice("");
  try{
   const blob=await uploadFile(file,kind,value=>setUploadProgress(Math.round(value*(isVideo?0.82:1))));
   let thumbnailUrl=null;
   if(isVideo){
    setBusy("compress");setUploadLabel("Generating and compressing video thumbnail…");const thumbnail=await generateVideoThumbnail(file);
    setUploadLabel("Uploading thumbnail…");const thumb=await uploadFile(thumbnail,"thumbnail",value=>setUploadProgress(82+Math.round(value*0.18)));thumbnailUrl=thumb.url;
   }
   setForm(old=>({...old,media:[...old.media,{type:isVideo?"VIDEO":"IMAGE",url:blob.url,thumbnailUrl,description:""}]}));
   setNotice("Upload complete. A thumbnail was generated for the video. Add a description, then save the post.");
  }catch(e){setError(e.message||"Upload failed.");}finally{setBusy("");setUploadProgress(0);setUploadLabel("");if(mediaRef.current)mediaRef.current.value="";}
 }
 async function handleMediaSelection(event){const files=Array.from(event.target.files||[]);for(const file of files)await doUpload(file);}
 async function submit(e){e.preventDefault();setError("");setNotice("");if(form.type!=="ARTICLE"&&!form.media.length)return setError("Add at least one image or video to this post.");if(form.type==="ARTICLE"&&!form.content.trim())return setError("Write the article content first.");
  setBusy("save");try{const body={...form,tags:form.tags.split(",").map(x=>x.trim()).filter(Boolean),priority:Number(form.priority)||0};delete body.tagsText;await apiRequest(editId?"/v1/trending/admin/"+editId:"/v1/trending/admin",{method:editId?"PATCH":"POST",body:JSON.stringify(body)});setForm(empty);setEditId("");await load();setNotice("Post saved as a draft. Publish it manually from the library.");}catch(e){setError(e.message||"Could not save post.");}finally{setBusy("");}}
 async function status(item,next){try{await apiRequest("/v1/trending/admin/"+item.id,{method:"PATCH",body:JSON.stringify({status:next})});await load();setNotice(next==="PUBLISHED"?"Post published.":"Post unpublished.");}catch(e){setError(e.message||"Status update failed.");}}
 async function remove(item){if(!window.confirm("Delete this post? Uploaded Blob files will remain in storage."))return;try{await apiRequest("/v1/trending/admin/"+item.id,{method:"DELETE"});await load();setNotice("Post deleted.");}catch(e){setError(e.message||"Delete failed.");}}
 function edit(item){setEditId(item.id);setForm({type:item.type||"VIDEO",title:item.title,slug:item.slug||"",description:item.description||"",content:item.content||"",category:item.category||"",tags:(item.tags||[]).join(", "),priority:String(item.priority||0),isFeatured:!!item.isFeatured,videoUrl:item.videoUrl||"",imageUrls:item.imageUrls||[],thumbnailUrl:item.thumbnailUrl||"",media:item.media?.length?item.media:[...(item.videoUrl?[{type:"VIDEO",url:item.videoUrl,description:""}]:[]),...(item.imageUrls||[]).map(url=>({type:"IMAGE",url,description:""}))]});window.scrollTo({top:0,behavior:"smooth"});}
 if(loading)return <main className="nh-trending-admin">Loading content management…</main>;
 if(!user)return <main className="nh-trending-admin"><p>{error||"Super-admin access required."}</p><Link href="/admin/dashboard">Admin dashboard</Link></main>;
 return <main className="nh-trending-admin">
  <header className="nh-trending-admin-header"><div><span className="nh-trending-eyebrow">NAIROBIHUB · CONTROL CENTRE</span><h1>Trending content</h1><p>Publish searchable videos, image posts and written articles.</p></div><Link href="/admin/dashboard">← Admin dashboard</Link></header>
  {error&&<p className="nh-trending-alert error" role="alert">{error}</p>}{notice&&<p className="nh-trending-alert success" role="status">{notice}</p>}
  <section className="nh-trending-panel"><div className="nh-trending-heading"><div><span>CONTENT EDITOR</span><h2>{editId?"Edit post":"Create a post"}</h2></div><b>Manual publishing</b></div>
   <form onSubmit={submit}>
    <label>Post type<select value={form.type} onChange={e=>setForm(old=>({...old,type:e.target.value}))}><option value="ARTICLE">Written article</option><option value="VIDEO">Video post</option><option value="IMAGE">Image post</option></select></label>
    <div className="nh-trending-fields"><label>Title<input required maxLength={160} value={form.title} onChange={e=>setForm(old=>({...old,title:e.target.value,slug:old.slug?old.slug:e.target.value.toLowerCase().normalize("NFKD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,150)}))}/></label><label>URL slug<input placeholder="generated-from-title" value={form.slug} onChange={e=>set("slug",e.target.value)}/></label></div>
    <label>Short description / excerpt<RichTextEditor value={form.description} onChange={value=>set("description",value)}/></label>
    <div className="nh-trending-fields"><label>Category<input value={form.category} onChange={e=>set("category",e.target.value)} placeholder="News, Lifestyle, Guides…"/></label><label>Tags (comma separated)<input value={form.tags} onChange={e=>set("tags",e.target.value)} placeholder="Kenya, Nairobi, guide"/></label></div>
    {form.type==="ARTICLE"&&<label>Article content<textarea className="nh-trending-editor" required rows="16" value={form.content} onChange={e=>set("content",e.target.value)} placeholder="Write your article here. Separate paragraphs with blank lines."/></label>}
    <div className="nh-trending-uploads"><div><b>Blog media gallery</b><p>Add multiple images and videos. Images: JPG, PNG or WebP up to 5 MB. Videos: MP4, WebM or MOV up to 200 MB.</p><button type="button" disabled={!!busy} onClick={()=>mediaRef.current?.click()}>{busy?"Uploading…":"Add images or videos"}</button><input ref={mediaRef} hidden multiple type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" onChange={handleMediaSelection}/><small className="ok">{form.media.length} media item(s) added</small>{(busy==="upload"||busy==="compress")&&<div className={"nh-upload-progress "+(busy==="compress"?"is-compressing":"")} role="status" aria-live="polite"><div className="nh-upload-progress-copy"><strong><i className="nh-upload-spinner" aria-hidden="true"/>{uploadLabel}</strong><span>{busy==="compress"?"Working…":uploadProgress+"%"}</span></div><div className="nh-upload-progress-track"><span style={{width:uploadProgress+"%"}}/></div><small>{busy==="compress"?"Optimising media in your browser. Please wait…":"Keep this page open while the upload completes."}</small></div>}</div></div>
    {form.media.length>0&&<div className="nh-trending-media-editor">{form.media.map((media,i)=><div className="nh-trending-media-edit" key={media.url}><div className="preview">{media.type==="VIDEO"?<video src={media.url} poster={media.thumbnailUrl||undefined} controls preload="metadata"/>:<img src={media.url} alt={"Media "+(i+1)}/>}</div><div className="fields"><b>{media.type==="VIDEO"?"Video":"Image"} {i+1}</b><label>Media description / caption<textarea rows="3" value={media.description||""} onChange={e=>setForm(old=>({...old,media:old.media.map((m,index)=>index===i?{...m,description:e.target.value}:m)}))} placeholder="Describe this image or video…"/></label><button type="button" onClick={()=>set("media",form.media.filter((_,index)=>index!==i))}>Remove media</button></div></div>)}</div>}
    <div className="nh-trending-fields"><label>Priority<input type="number" min="0" max="1000" value={form.priority} onChange={e=>set("priority",e.target.value)}/></label><label className="nh-trending-check"><input type="checkbox" checked={form.isFeatured} onChange={e=>set("isFeatured",e.target.checked)}/> Feature this post</label></div>
    <div className="nh-trending-actions"><button className="primary" disabled={!!busy}>{busy==="save"?"Saving…":editId?"Save changes":"Save as draft"}</button>{editId&&<button type="button" onClick={()=>{setEditId("");setForm(empty);}}>Cancel</button>}</div>
   </form>
  </section>
  <section className="nh-trending-panel"><div className="nh-trending-heading"><div><span>CONTENT LIBRARY</span><h2>Manage posts ({items.length})</h2></div><Link href="/trending-short-nudes-and-sexy-videos-in-kenya">View public page ↗</Link></div>
   {!items.length?<p className="nh-trending-empty">No trending posts yet.</p>:<div className="nh-trending-list">{items.map(item=><article key={item.id}><div className="thumb">{item.thumbnailUrl?<img src={item.thumbnailUrl} alt=""/>:item.media?.[0]?.type==="VIDEO"?<video src={item.media[0].url} poster={item.media[0].thumbnailUrl||undefined} preload="metadata" muted/>:item.media?.[0]?<img src={item.media[0].url} alt=""/>:item.imageUrls?.[0]?<img src={item.imageUrls[0]} alt=""/>:item.videoUrl?<video src={item.videoUrl} preload="metadata" muted/>:<span>ARTICLE</span>}</div><div className="copy"><h3>{item.title} <span className={item.status==="PUBLISHED"?"live":"draft"}>{item.status==="PUBLISHED"?"Published":"Draft"}</span></h3><p>{item.type} · {item.category||"Uncategorised"}</p><small>{Number(item.impressionCount||0).toLocaleString()} impressions · {Number(item.viewCount||0).toLocaleString()} opens/plays</small></div><div className="item-actions"><button onClick={()=>edit(item)}>Edit</button><button onClick={()=>status(item,item.status==="PUBLISHED"?"DRAFT":"PUBLISHED")}>{item.status==="PUBLISHED"?"Unpublish":"Publish"}</button><button className="danger" onClick={()=>remove(item)}>Delete</button></div></article>)}</div>}
  </section>
 </main>;
}
