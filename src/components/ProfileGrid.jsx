"use client";
import {useState} from "react";
import ProfileCard from "./ProfileCard";
export default function ProfileGrid({profiles}){
  const [layout,setLayout]=useState("two");
  return <div className="listing-results">
    <div className="listing-tools"><span className="muted">{profiles.length} profiles</span><div className="view-switch" role="group" aria-label="Listing layout">
      <button type="button" className={layout==="one"?"active":""} aria-label="One listing per row" title="One listing per row" aria-pressed={layout==="one"} onClick={()=>setLayout("one")}><span className="view-one-icon"><i/></span></button>
      <button type="button" className={layout==="two"?"active":""} aria-label="Two listings per row" title="Two listings per row" aria-pressed={layout==="two"} onClick={()=>setLayout("two")}><span className="view-two-icon"><i/><i/></span></button>
    </div></div>
    <div className={`profile-grid view-${layout}`}>{profiles.map(profile=><ProfileCard key={profile.id} profile={profile}/>)}</div>
  </div>;
}
