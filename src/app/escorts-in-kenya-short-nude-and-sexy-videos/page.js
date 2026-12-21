import { profiles } from "../../data/site-data";
import ReelsFeed from "../../components/ReelsFeed";

export const metadata = {
  title: "Short videos in Kenya | NairobiHub",
  description: "Discover short profile videos and reels from across Kenya.",
};

export default function VideosDirectory() {
  return <ReelsFeed profiles={profiles} />;
}
