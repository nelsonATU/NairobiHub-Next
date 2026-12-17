"use client";
import {useState} from "react";
import ProfileCard from "./ProfileCard";
const modes=[{id:"list",label:"List view",icon:"list"},{id:"2",label:"2 per row",icon:"two"},{id:"4",label:"4 per row",icon:"four"},{id:"6",label:"6 per row",icon:"six"}];
export default function ProfileGrid({profiles}){
  const [layout,setLayout]=useState("2");
  return <div className="listing-results">
    <div className="listing-tools"><span className="muted">{profiles.length} profiles</span><div className="view-switch" role="group" aria-label="Listing display">
      {modes.map(mode=><button key={mode.id} type="button" className={layout===mode.id?"active":""} aria-label={mode.label} title={mode.label} aria-pressed={layout===mode.id} onClick={()=>setLayout(mode.id)}><span className={`view-symbol ${mode.icon}`}>{mode.icon==="list"?"☷":mode.id}</span></button>)}
    </div></div>
    <div className={`profile-grid view-${layout}`}>{profiles.map(profile=><ProfileCard key={profile.id} profile={profile}/>)}</div>
  </div>;
}
