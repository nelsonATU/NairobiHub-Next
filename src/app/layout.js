import "./globals.css";
import SiteHeader from "@/components/SiteHeader";

export const metadata = {
  title: "NairobiHub | Discover Nairobi",
  description: "Discover profiles, videos and places across Nairobi.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <footer className="site-footer">NairobiHub · Adults only (18+). Please use the site responsibly.</footer>
      </body>
    </html>
  );
}