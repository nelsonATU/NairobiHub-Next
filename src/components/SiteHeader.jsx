"use client";
import {useEffect,useState} from "react";
import Link from "next/link";

export default function SiteHeader(){
 const [open,setOpen]=useState(false);
 const [role,setRole]=useState("guest");
 const standard=role==="user";
 useEffect(()=>{const close=event=>{if(event.key==="Escape")setOpen(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[]);
 return <><header className="topbar"><Link className="brand" href="/">Nairobi<span>Hub</span></Link><nav className="toplinks" aria-label="Main navigation"><Link href="/#directory">Explore</Link><Link href="/favourites">Favourites</Link><Link href="/videos">Videos</Link><Link href="/#safety">Safety</Link><Link className="primary" href="/advertise">List your profile</Link></nav><button className="user-icon" aria-label="Open account menu" aria-expanded={open} onClick={()=>setOpen(true)}><span>♙</span></button></header>{open&&<div className="drawer-backdrop" onClick={()=>setOpen(false)}><aside className="account-drawer" role="dialog" aria-modal="true" aria-label="Account menu" onClick={e=>e.stopPropagation()}><div className="drawer-heading"><strong>Account</strong><button aria-label="Close menu" onClick={()=>setOpen(false)}>×</button></div><div className="drawer-role"><span className="avatar">G</span><div><b>{standard?"Member":"Guest visitor"}</b><small>{standard?"Standard account":"Browsing NairobiHub"}</small></div></div>{standard?<><Link className="drawer-action" href="/model/apply">Join model program</Link><button className="drawer-action secondary" onClick={()=>{setRole("guest");setOpen(false)}}>Sign out</button></>:<><p className="drawer-note">Sign in to manage your account, save profiles and submit an application.</p><Link className="drawer-action" href="/signin">Sign in</Link><Link className="drawer-action secondary" href="/create-account">Create account</Link><div className="drawer-demo"><small>Preview standard-user sidebar</small><button onClick={()=>setRole("user")}>Switch to standard user</button></div></>}</aside></div>}</>;
}
