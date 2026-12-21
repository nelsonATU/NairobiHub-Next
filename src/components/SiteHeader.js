"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { UserRound, X, LogIn, UserPlus } from "lucide-react";
import { createClient } from "../lib/supabase/client";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const close = () => setOpen(false);

  useEffect(() => {
    let supabase;
    let subscription;
    try {
      supabase = createClient();
      supabase.auth.getUser().then(({ data }) => {
        if (data.user) setUser({ name: data.user.user_metadata?.full_name || data.user.email, email: data.user.email });
      });
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        const account = session?.user;
        setUser(account ? { name: account.user_metadata?.full_name || account.email, email: account.email } : null);
      });
      subscription = data.subscription;
    } catch (error) {
      console.warn("NairobiHub authentication is not configured yet.", error.message);
    }
    return () => subscription?.unsubscribe();
  }, []);

  async function signOut() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setUser(null);
      close();
    } catch (error) {
      console.error("Could not sign out.", error);
    }
  }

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
        {user ? <>
          <div className="account-chip"><span className="avatar">{(user.name || "U")[0].toUpperCase()}</span><div><b>{user.name}</b><small>{user.email}</small></div></div>
          <Link className="side-action" href="/model/apply" onClick={close}>Join model program</Link>
          <button className="side-action muted" onClick={signOut}>Sign out</button>
        </> : <>
          <p className="side-muted">Sign in to manage your account, save profiles and submit an application.</p>
          <Link className="side-action" href="/signin" onClick={close}><LogIn size={17}/> Sign in</Link>
          <Link className="side-action muted" href="/create-account" onClick={close}><UserPlus size={17}/> Create account</Link>
        </>}
      </aside>
    </div>}
  </>;
}
