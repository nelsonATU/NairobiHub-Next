import ProfileGrid from "../../components/ProfileGrid";
export const metadata={title:"Favourites | NairobiHub",description:"Your saved NairobiHub directory profiles."};
export default function Favourites(){return <main className="page-content"><div className="eyebrow">YOUR COLLECTION</div><h1>Favourites</h1><p className="lead">Profiles you have saved on this device.</p><ProfileGrid favouritesOnly/></main>}
