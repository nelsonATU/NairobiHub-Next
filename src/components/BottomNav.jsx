"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Heart, Plus, Play, Grid2X2 } from "lucide-react";

const items = [
  { label: "Discover", href: "/", Icon: Home },
  { label: "Favourites", href: "/favourites", Icon: Heart },
  { label: "Advertise", href: "/advertise", Icon: Plus },
  { label: "Videos", href: "/videos", Icon: Play },
  { label: "Trending", href: "/trending-short-nudes-and-sexy-videos-in-kenya", Icon: Grid2X2 },
];

export default function BottomNav() {
  const pathname = usePathname() || "/";
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {items.map(({ label, href, Icon }, index) => {
        const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className={`bottom-nav-item${active ? " active" : ""}${index === 2 ? " bottom-nav-advertise" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <span className="bottom-nav-icon"><Icon aria-hidden="true" strokeWidth={active ? 2.5 : 2} /></span>
            <span className="bottom-nav-label">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
