"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { UserRound, X, LogIn, UserPlus, LogOut, Heart, ShieldCheck, LayoutDashboard, Sparkles } from "lucide-react";
import { apiRequest } from "@/lib/api";

const roleLabels = {
  USER: "Member",
  MODEL: "Model",
  AGENCY_ADMIN: "Agency administrator",
  SUPER_ADMIN: "Super administrator",
};

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    const handleKeyDown = event => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me")
      .then(data => { if (active) setUser(data.user); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function signOut() {
    setSigningOut(true);
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      close();
      setSigningOut(false);
      window.location.assign("/");
    }
  }

  return <>
    <header className="header">
      <Link href="/" className="brand" onClick={close}>NAIROBI<span>HUB</span></Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        <Link href="/#directory">Explore</Link><Link href="/videos">Videos</Link><Link href="/favourites">Favourites</Link><Link href="/trending-short-nudes-and-sexy-videos-in-kenya">Trending</Link><Link href="/advertise">Advertise</Link><Link href="/#safety">Safety</Link>
      </nav>
      <button className="user-trigger" aria-label="Open account menu" aria-expanded={open} aria-controls="account-sidebar" onClick={() => setOpen(true)}><UserRound size={21}/></button>
    </header>
    {open && <div className="scrim" onClick={close}>
      <aside id="account-sidebar" className="sidebar" role="dialog" aria-modal="true" aria-label="Account menu" onClick={e => e.stopPropagation()}>
        <div className="sidebar-top"><strong>Account</strong><button className="icon-button" onClick={close} aria-label="Close menu"><X/></button></div>
        {loading ? <p className="side-muted">Checking your session...</p> : user ? <>
          <div className="account-chip">
            <div className="avatar">{(user.name || user.email || "N").slice(0,1).toUpperCase()}</div>
            <div><strong>{user.name || "NairobiHub member"}</strong><small>{user.email}</small><small>{roleLabels[user.role] || "Member"}</small></div>
          </div>
          <div className="sidebar-links">
            <Link href="/favourites" onClick={close}><Heart size={17}/> Saved favourites</Link>
            {user.role === "AGENCY_ADMIN" && <Link href="/agency/dashboard" onClick={close}><LayoutDashboard size={17}/> Agency dashboard</Link>}
            {user.role === "SUPER_ADMIN" && <Link href="/admin/users" onClick={close}><ShieldCheck size={17}/> Manage users and roles</Link>}
          </div>
          {user.role === "USER" && <Link className="side-action" href="/model/apply" onClick={close}><Sparkles size={17}/> Join as a model</Link>}
          {user.role === "MODEL" && <Link className="side-action" href="/model/dashboard" onClick={close}><LayoutDashboard size={17}/> Model dashboard</Link>}
          <button className="side-action muted" type="button" onClick={signOut} disabled={signingOut}><LogOut size={17}/> {signingOut ? "Signing out..." : "Sign out"}</button>
        </> : <>
          <p className="side-muted">Sign in to manage your account, save profiles and submit an application.</p>
          <Link className="side-action" href="/signin" onClick={close}><LogIn size={17}/> Sign in</Link>
          <Link className="side-action muted" href="/create-account" onClick={close}><UserPlus size={17}/> Create account</Link>
        </>}
      </aside>
    </div>}
  </>;
}
