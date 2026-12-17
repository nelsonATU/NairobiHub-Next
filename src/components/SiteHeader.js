"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, X, UserRound, Home, Video, Heart, Flame, LogIn, UserPlus } from "lucide-react";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const close = () => setOpen(false);
  return <>
    <header className="header">
      <Link href="/" className="brand" onClick={close}>NAIROBI<span>HUB</span></Link>
      <nav className="desktop-nav">
        <Link href="/">Home</Link><Link href="/videos">Videos</Link><Link href="/favourites">Favourites</Link><Link href="/trending-short-nudes-and-sexy-videos-in-kenya">Trending</Link>
      </nav>
      <button className="user-trigger" aria-label="Open account menu" onClick={() => setOpen(true)}><UserRound size={21}/></button>
    </header>
    {open && <div className="scrim" onClick={close}>
      <aside className="sidebar" onClick={e => e.stopPropagation()}>
        <div className="sidebar-top"><strong>Account</strong><button className="icon-button" onClick={close} aria-label="Close menu"><X/></button></div>
        {user ? <><div className="account-chip"><span className="avatar">{user.name[0]}</span><div><b>{user.name}</b><small>{user.role}</small></div></div><Link className="side-action" href="/model/apply" onClick={close}>Join model program</Link><button className="side-action muted" onClick={() => {setUser(null);close();}}>Sign out</button></> :
          <><p className="side-muted">Sign in to manage your account and saved listings.</p><Link className="side-action" href="/signin" onClick={close}><LogIn size={17}/> Sign in</Link><Link className="side-action muted" href="/create-account" onClick={close}><UserPlus size={17}/> Create account</Link><div className="demo-login"><small>Demo preview</small><button onClick={() => setUser({name:"Demo User",role:"Standard user"})}>Preview standard user sidebar</button></div></>}
        {!user && <div className="sidebar-links"><Link href="/" onClick={close}><Home size={17}/> Home</Link><Link href="/videos" onClick={close}><Video size={17}/> Videos</Link><Link href="/favourites" onClick={close}><Heart size={17}/> Favourites</Link><Link href="/trending-short-nudes-and-sexy-videos-in-kenya" onClick={close}><Flame size={17}/> Trending</Link></div>}
      </aside>
    </div>}
  </>;
}