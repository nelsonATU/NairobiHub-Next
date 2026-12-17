"use client";
import {useMemo,useState} from "react";
import ProfileCard from "./ProfileCard";

const modes=[{id:"list",label:"List view"},{id:"2",label:"2 per row"},{id:"4",label:"4 per row"},{id:"6",label:"6 per row"}];
const categories=[
  {id:"all",label:"All"},
  {id:"girls",label:"Girls"},
  {id:"gay",label:"Gay"},
  {id:"trans",label:"Trans"}
];
function matchesCategory(profile,category){
  const value=String(profile.category||"").toLowerCase();
  if(category==="all")return true;
  if(category==="girls")return value==="women"||value==="girls"||value==="female";
  if(category==="trans")return value.includes("trans");
  if(category==="gay")return value==="gay"||value==="gay men"||value==="men";
  return true;
}
export default function ProfileGrid({profiles}){
  const [layout,setLayout]=useState("2");
  const [category,setCategory]=useState("all");
  const filteredProfiles=useMemo(()=>profiles.filter(profile=>matchesCategory(profile,category)),[profiles,category]);
  return <div className="listing-results">
    <nav className="eros-category-filter" aria-label="Browse profile categories">
      {categories.map(item=><button key={item.id} type="button" className={category===item.id?"active":""} aria-pressed={category===item.id} onClick={()=>setCategory(item.id)}>{item.label}</button>)}
    </nav>
    <div className="listing-tools"><span className="muted">{filteredProfiles.length} {filteredProfiles.length===1?"profile":"profiles"}</span><div className="view-switch" role="group" aria-label="Listing display">
      {modes.map(mode=><button key={mode.id} type="button" className={layout===mode.id?"active":""} aria-label={mode.label} title={mode.label} aria-pressed={layout===mode.id} onClick={()=>setLayout(mode.id)}><span className={`view-symbol ${mode.id}`}>{mode.id==="list"?"☷":mode.id}</span></button>)}
    </div></div>
    {filteredProfiles.length?<div className={`profile-grid view-${layout}`}>{filteredProfiles.map(profile=><ProfileCard key={profile.id} profile={profile}/>)}</div>:<div className="eros-filter-empty">No profiles are currently listed in this category.</div>}
  </div>;
}
