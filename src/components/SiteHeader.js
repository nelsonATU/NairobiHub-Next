"use client";
import { useState } from "react";
import Link from "next/link";
import { UserRound, X, LogIn, UserPlus } from "lucide-react";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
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
        <p className="side-muted">Sign in to manage your account, save profiles and submit an application.</p>
        <Link className="side-action" href="/signin" onClick={close}><LogIn size={17}/> Sign in</Link>
        <Link className="side-action muted" href="/create-account" onClick={close}><UserPlus size={17}/> Create account</Link>
        <Link className="side-action muted" href="/model/apply" onClick={close}>Join model program</Link>
      </aside>
    </div>}
  </>;
}
