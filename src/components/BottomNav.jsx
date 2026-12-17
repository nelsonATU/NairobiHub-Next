import Link from "next/link";
import { navItems } from "../data/site-data";
export default function BottomNav({active=""}){return <nav className="bottom-nav" aria-label="Main navigation">{navItems.map(item=><Link key={item.href} href={item.href} className={active===item.href?"active":""}><span>{item.icon}</span>{item.label}</Link>)}</nav>}
