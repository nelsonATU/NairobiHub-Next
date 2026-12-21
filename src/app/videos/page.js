import { profiles } from "../../data/site-data";
import ReelsFeed from "../../components/ReelsFeed";

export const metadata = {
  title: "Reels | NairobiHub",
  description: "Watch short profile videos and reels from across Kenya.",
};

export default function Videos() {
  return <ReelsFeed profiles={profiles} />;
}
