"use client";
import {useEffect,useState} from "react";
import ProfileGrid from "../../components/ProfileGrid";
import {profiles} from "../../data/site-data";
export default function Favourites(){const [saved,setSaved]=useState([]);useEffect(()=>{try{setSaved(JSON.parse(localStorage.getItem("nairobihub-favourites")||"[]"))}catch{}},[]);const chosen=profiles.filter(p=>saved.includes(p.id));return <main className="page-content"><div className="eyebrow">YOUR COLLECTION</div><h1>Favourites</h1><p className="lead">Profiles you have saved on this device.</p>{chosen.length?<ProfileGrid profiles={chosen}/>:<div className="empty-state"><h2>No saved profiles yet</h2><p>Use the heart icon on a profile card to add it to your favourites.</p></div>}</main>}
