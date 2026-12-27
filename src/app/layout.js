import "./globals.css";
import SiteHeader from "../components/SiteHeader";
import BottomNav from "../components/BottomNav";
import AgeGate from "../components/AgeGate";

export const metadata = {
  title: {default:"NairobiHub | Kenya Adult Advertising Directory",template:"%s | NairobiHub"},
  description: "Browse adult advertising profiles by location across Kenya. NairobiHub is an independent information and advertising directory, not a booking agency.",
  applicationName:"NairobiHub",
  robots:{index:true,follow:true},
};

const directoryDisclaimer = "NairobiHub is an advertising and information directory. We only sell advertisement space. We are not an escort agency and are not involved in arranging or providing escort or prostitution services. Adult individuals may advertise their time and companionship to other adults. We do not provide a booking service, arrange meetings, or take responsibility for third-party listings, websites, or contacts you reach via this portal. Any price indicated relates to time only. Anything further is a private matter between consenting adults. You are responsible for complying with local laws. 18+ only.";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AgeGate />
        <SiteHeader />
        {children}
        <BottomNav />
        <footer className="site-footer">
          <div className="site-footer-inner">
            <p className="site-footer-disclaimer">{directoryDisclaimer}</p>
            <div className="site-footer-bottom">
              © {new Date().getFullYear()} NairobiHub · Adults only · Respect, privacy and personal safety matter.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
