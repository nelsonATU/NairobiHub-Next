import "./globals.css";
import SiteHeader from "../components/SiteHeader";
import BottomNav from "../components/BottomNav";
export const metadata={title:"NairobiHub | Kenya Directory",description:"Explore profiles and locations across Kenya on NairobiHub."};
export default function RootLayout({children}){return <html lang="en"><body><SiteHeader/>{children}<BottomNav/><footer className="site-footer">© {new Date().getFullYear()} NairobiHub · Adults only · Respect, privacy and personal safety matter.</footer></body></html>}
