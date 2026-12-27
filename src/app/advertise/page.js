"use client";
import Link from "next/link";
import {useCallback,useEffect,useState} from "react";
import {apiRequest} from "@/lib/api";

function formatPrice(value){return new Intl.NumberFormat("en-KE",{style:"currency",currency:"KES",maximumFractionDigits:0}).format(Number(value||0))}
export default function Advertise(){
 const [plans,setPlans]=useState([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const loadPlans=useCallback(async()=>{
   setLoading(true);setError("");
   try{const result=await apiRequest("/subscriptions/plans");setPlans(Array.isArray(result)?result:Array.isArray(result?.plans)?result.plans:[])}
   catch(requestError){setError(requestError.message||"Could not load advertising plans.")}
   finally{setLoading(false)}
 },[]);
 useEffect(()=>{loadPlans()},[loadPlans]);
 return <main className="page-content nh-advertise-page">
  <div className="page-heading"><div className="eyebrow">ADVERTISER CENTRE</div><h1>Advertise on NairobiHub</h1><p>Choose a listing plan, create your profile and manage your advert from your dashboard. Browsing the directory is free.</p></div>
  <section className="advertise-benefits" aria-label="Advertiser benefits"><div><strong>01</strong><span>Choose a plan that fits your advert</span></div><div><strong>02</strong><span>Manage your profile and media</span></div><div><strong>03</strong><span>Renew securely using M-Pesa</span></div></section>
  <div className="section-heading nh-plan-heading"><div><div className="eyebrow">TRANSPARENT PRICING</div><h2>Available advertising plans</h2></div></div>
  {loading?<div className="directory-loading" role="status">Loading available plans…</div>:error?<div className="plan-load-error" role="alert"><p>{error}</p><button type="button" onClick={loadPlans}>Try again</button></div>:plans.length?<div className="plan-grid nh-live-plan-grid">{plans.map((plan,index)=><article className={`plan-card nh-live-plan-card ${plan.featuredPlacement?"is-featured":""}`} key={plan.id||plan.slug}>
    {plan.featuredPlacement&&<span className="nh-plan-featured-label">FEATURED PLACEMENT</span>}
    <h2>{plan.name}</h2><p className="nh-plan-description">{plan.description||"Advertising plan for your NairobiHub listing."}</p>
    <div className="nh-plan-price">{formatPrice(plan.priceKsh)}<small> / {plan.durationDays} days</small></div>
    <ul className="nh-plan-limits"><li>Up to {plan.maxActiveAdverts} active advert{plan.maxActiveAdverts===1?"":"s"}</li><li>{plan.maxGalleryImages} gallery photos</li><li>{plan.maxVideos} videos</li><li>{plan.featuredPlacement?"Featured placement":"Standard directory placement"}</li></ul>
    {Array.isArray(plan.features)&&plan.features.length>0&&<ul className="nh-plan-features">{plan.features.map((feature,i)=><li key={i}>{feature}</li>)}</ul>}
    <Link className="button primary nh-plan-cta" href="/model/apply">Create your profile</Link>
  </article>)}</div>:<div className="empty-state"><h2>Plans are being updated</h2><p>Advertising plans are temporarily unavailable. Please check again shortly.</p><button className="button outline" type="button" onClick={loadPlans}>Refresh plans</button></div>}
  <p className="nh-advertise-note">A listing is activated only after it meets the directory’s approval requirements and the selected plan’s payment is confirmed. Plan benefits and limits are shown above.</p>
 </main>
}
