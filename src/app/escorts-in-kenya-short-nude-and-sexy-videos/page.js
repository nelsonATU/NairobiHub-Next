import {profiles} from "../../data/site-data";
import ProfileGrid from "../../components/ProfileGrid";
export const metadata={title:"Videos in Kenya | NairobiHub"};
export default function VideosDirectory(){return <main className="page-content"><div className="eyebrow">VIDEO DIRECTORY</div><h1>Videos</h1><p className="lead">Explore profiles that may include video posts. Open a profile to view available media and details.</p><ProfileGrid profiles={profiles}/></main>}
