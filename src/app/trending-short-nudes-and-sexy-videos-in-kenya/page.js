import {profiles} from "../../../data/site-data";
import ProfileGrid from "../../../components/ProfileGrid";
export const metadata={title:"Trending short videos in Kenya | NairobiHub"};
export default function Trending(){return <main className="page-content"><div className="eyebrow">TRENDING DIRECTORY</div><h1>Trending in Kenya</h1><p className="lead">Discover popular profiles and recent posts from across Kenya.</p><ProfileGrid profiles={profiles.slice(0,6)}/></main>}
