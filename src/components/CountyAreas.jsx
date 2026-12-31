"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

export default function CountyAreas({ countySlug, countyName }) {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    apiRequest("/locations/areas?county=" + encodeURIComponent(countySlug))
      .then(result => {
        if (active) setAreas(Array.isArray(result?.areas) ? result.areas : []);
      })
      .catch(requestError => {
        if (active) setError(requestError.message || "Unable to load areas for this county.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [countySlug]);

  return (
    <section className="directory-section county-areas-section" aria-labelledby="county-areas-heading">
      <div className="section-heading">
        <div>
          <div className="eyebrow">EXPLORE BY AREA</div>
          <h2 id="county-areas-heading">Areas in {countyName} County</h2>
          <p className="county-directory-hint">Choose an area to explore its local directory.</p>
        </div>
        {!loading && !error ? <span className="county-total">{areas.length} areas</span> : null}
      </div>
      {loading ? <p className="directory-feedback" role="status">Loading areas…</p> :
        error ? <p className="directory-feedback" role="alert">{error}</p> :
        areas.length ? (
          <nav className="area-grid county-area-grid" aria-label={`Areas in ${countyName} County`}>
            {areas.map(area => (
              <Link
                className="area-chip county-area-chip"
                href={`/escorts-in-${area.slug}`}
                key={area.id}
              >
                <span>{area.name}</span><span aria-hidden="true">→</span>
              </Link>
            ))}
          </nav>
        ) : <p className="directory-feedback">No areas have been added for {countyName} County yet.</p>}
    </section>
  );
}
