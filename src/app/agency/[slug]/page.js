import Link from "next/link";

const configuredApiUrl = (process.env.BACKEND_API_URL || "https://nairobihub-backend.vercel.app").replace(/\\/+$/, "");
const API_BASE_URL = /\\/api\\/v1$/i.test(configuredApiUrl) ? configuredApiUrl : configuredApiUrl + "/api/v1";

export const dynamic = "force-dynamic";

export default async function AgencyPage({ params }) {
  const { slug } = await params;
  let agency = null;
  let failed = false;
  try {
    const response = await fetch(API_BASE_URL + "/agencies/" + encodeURIComponent(slug), { cache: "no-store" });
    if (response.ok) ({ agency } = await response.json());
    else failed = response.status !== 404;
  } catch {
    failed = true;
  }

  if (!agency) return <main className="page-content">
    <Link className="back" href="/">← Back to directory</Link>
    <section className="empty-state"><h1>{failed ? "Agency details are temporarily unavailable" : "Agency not found"}</h1><p>{failed ? "Please try again shortly." : "This agency page may have been removed or the address may be incorrect."}</p></section>
  </main>;

  const listings = agency.listings || [];
  return <main className="page-content">
    <Link className="back" href="/">← Back to directory</Link>
    {agency.bannerImageUrl && <div style={{ width: "100%", aspectRatio: "16 / 5", maxHeight: 340, overflow: "hidden", borderRadius: 14, marginBottom: 24 }}><img src={agency.bannerImageUrl} alt={agency.name + " banner"} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>}
    <div className="eyebrow">AGENCY</div>
    <h1>{agency.name}</h1>
    <p className="lead">{agency.area || ""}{agency.county ? ", " + agency.county + " County" : ""}</p>
    {agency.description && <p>{agency.description}</p>}
    {agency.phone && <p>Contact: {agency.phone}{agency.email ? " · " + agency.email : ""}</p>}
    <section className="location-content">
      <h2>Escort profiles</h2>
      {listings.length === 0
        ? <div className="empty-state"><h3>No profiles published yet</h3><p>Approved agency profiles with an active subscription will appear here.</p></div>
        : <div className="model-form-grid">{listings.map(listing => <article className="auth-card" key={listing.id}>
            {listing.media?.[0]?.url && <img src={listing.media[0].url} alt={listing.name} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: 10 }} />}
            <h3>{listing.name}</h3><p>{listing.area}, {listing.county}</p><p>{listing.phone}</p>
            {listing.description && <p>{listing.description}</p>}
            <Link className="button" href={"/escort/" + listing.slug}>View profile</Link>
          </article>)}</div>}
    </section>
  </main>;
}
