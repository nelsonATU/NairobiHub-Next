"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

export default function CountyDirectory() {
  const [counties, setCounties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    apiRequest("/locations/counties").then(result => {
      if (!active) return;
      setCounties(Array.isArray(result?.counties) ? result.counties : []);
    }).catch(err => { if (active) setError(err.message || "Unable to load counties."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return <section id="counties" className="directory-section location-discovery-section">
    <div className="section-heading area-heading">
      <div><div className="eyebrow">KENYA · 47 COUNTIES</div><h2>Browse by county</h2>
      <p>Choose a county first, then narrow your search by area.</p></div>
    </div>
    {loading ? <p className="directory-feedback" role="status">Loading counties…</p> :
      error ? <p className="directory-feedback" role="alert">{error}</p> :
      <nav className="area-grid county-grid" aria-label="Browse counties">
        {counties.map(county => <Link className="area-chip county-chip" href={`/escorts-in-${county.slug}`} key={county.id}>{county.name}</Link>)}
      </nav>}
  </section>;
}
