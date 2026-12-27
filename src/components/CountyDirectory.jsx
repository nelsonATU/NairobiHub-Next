"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

export default function CountyDirectory() {
  const [counties, setCounties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/locations/counties").then(result => {
      if (!active) return;
      setCounties(Array.isArray(result?.counties) ? result.counties : []);
    }).catch(err => { if (active) setError(err.message || "Unable to load counties."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filteredCounties = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return counties;
    return counties.filter(county => county.name?.toLocaleLowerCase().includes(term));
  }, [counties, query]);

  return <section id="counties" className="directory-section location-discovery-section">
    <div className="section-heading area-heading">
      <div><div className="eyebrow">KENYA · 47 COUNTIES</div><h2>Find trusted escorts in Kenya</h2><p className="county-directory-hint">Choose a county to explore its local areas and directory.</p></div>
      <span className="county-total">{counties.length || 47} counties</span>
    </div>
    {!loading && !error ? <div className="county-search-wrap">
      <label className="sr-only" htmlFor="county-directory-search">Search counties</label>
      <input id="county-directory-search" className="county-directory-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search a county…" autoComplete="off" />
      {query ? <button type="button" className="county-search-clear" onClick={() => setQuery("")}>Clear</button> : null}
    </div> : null}
    {loading ? <p className="directory-feedback" role="status">Loading counties…</p> :
      error ? <p className="directory-feedback" role="alert">{error}</p> :
      filteredCounties.length ? <nav className="area-grid county-grid county-directory-grid" aria-label="Browse counties">
        {filteredCounties.map(county => <Link className="area-chip county-chip" href={`/escorts-in-${county.slug}`} key={county.id}><span>{county.name}</span><span className="county-chip-arrow" aria-hidden="true">→</span></Link>)}
      </nav> : <p className="county-no-results">No counties match “{query}”. Try another county name.</p>}
  </section>;
}
