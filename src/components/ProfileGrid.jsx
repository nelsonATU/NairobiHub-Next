import ProfileCard from "./ProfileCard";
export default function ProfileGrid({profiles}){return <div className="profile-grid">{profiles.map(profile=><ProfileCard key={profile.id} profile={profile}/>)}</div>}
