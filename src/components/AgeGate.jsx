"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
const AGE_KEY="nairobihub-adult-confirmed";
export default function AgeGate(){
  const [visible,setVisible]=useState(false);
  useEffect(()=>{try{setVisible(sessionStorage.getItem(AGE_KEY)!=="yes")}catch{setVisible(true)}},[]);
  const enter=()=>{try{sessionStorage.setItem(AGE_KEY,"yes")}catch{}setVisible(false)};
  if(!visible)return null;
  return <div className="nh-age-backdrop"><section className="nh-age-dialog" role="dialog" aria-modal="true" aria-labelledby="nh-age-title">
    <div className="nh-age-mark">18+</div><p className="eyebrow">NAIROBIHUB · KENYA</p><h1 id="nh-age-title">Adults only</h1>
    <p>This directory is intended only for adults aged 18 or over. Listings are third-party advertisements. NairobiHub does not arrange bookings or provide the advertised services.</p>
    <button type="button" className="nh-age-enter" onClick={enter}>I am 18 or older — Enter</button>
    <Link className="nh-age-leave" href="https://www.google.com/">I am under 18 — Leave</Link>
    <small>By continuing, you confirm that you are at least 18 and the age of majority where you live.</small>
  </section></div>;
}
