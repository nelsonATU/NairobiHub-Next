"use client";

export const AGENCY_BANNER_TEMPLATES = [
  { id: "noir-gold", name: "Noir Gold", description: "Premium black and gold" },
  { id: "rose", name: "Rose", description: "Soft rose and charcoal" },
  { id: "royal", name: "Royal", description: "Deep plum and champagne" },
  { id: "modern", name: "Modern", description: "Minimal white and magenta" },
  { id: "nairobi", name: "Nairobi", description: "Bold city-inspired layout" },
  { id: "classic", name: "Classic", description: "Clean navy and ivory" },
];

const THEMES = {
  "noir-gold": ["#111111", "#c9a45c", "#fff7e6"],
  rose: ["#24151d", "#e89ab2", "#fff1f5"],
  royal: ["#21152b", "#d8bd91", "#fff8e9"],
  modern: ["#fff8fb", "#d81b60", "#25212a"],
  nairobi: ["#171717", "#d98a55", "#ffffff"],
  classic: ["#14253b", "#e5d8bd", "#ffffff"],
};

const escapeXml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
}[char]));

export function createAgencyBannerSvg({ templateId = "noir-gold", name, location, services, phone }) {
  const [background, accent, foreground] = THEMES[templateId] || THEMES["noir-gold"];
  const serviceText = Array.isArray(services) ? services.join(" • ") : services;
  const isLight = templateId === "modern";
  const safeName = escapeXml(name || "YOUR AGENCY");
  const safeLocation = escapeXml(location || "Your location");
  const safeServices = escapeXml(serviceText || "Agency services");
  const safePhone = escapeXml(phone || "Contact number");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="500" viewBox="0 0 1600 500">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${background}"/><stop offset="1" stop-color="${isLight ? "#f4e8ed" : "#090909"}"/></linearGradient><linearGradient id="accent" x1="0" x2="1"><stop stop-color="${accent}"/><stop offset="1" stop-color="${isLight ? "#f2b5ca" : "#fff0c5"}"/></linearGradient></defs>
    <rect width="1600" height="500" fill="url(#bg)"/>
    <circle cx="1390" cy="80" r="300" fill="${accent}" opacity=".12"/><circle cx="1450" cy="480" r="250" fill="${accent}" opacity=".10"/>
    <path d="M0 430 Q500 330 920 500 L0 500Z" fill="${accent}" opacity=".12"/>
    <rect x="76" y="74" width="8" height="350" rx="4" fill="url(#accent)"/>
    <text x="125" y="135" fill="${accent}" font-family="Arial,sans-serif" font-size="25" font-weight="700" letter-spacing="7">NAIROBIHUB • AGENCY</text>
    <text x="125" y="250" fill="${foreground}" font-family="Arial,sans-serif" font-size="76" font-weight="800">${safeName.slice(0, 36)}</text>
    <text x="128" y="310" fill="${accent}" font-family="Arial,sans-serif" font-size="31" font-weight="600">${safeLocation.slice(0, 65)}</text>
    <text x="128" y="370" fill="${foreground}" opacity=".9" font-family="Arial,sans-serif" font-size="25">${safeServices.slice(0, 90)}</text>
    <rect x="1220" y="350" width="300" height="78" rx="12" fill="${accent}"/>
    <text x="1370" y="382" text-anchor="middle" fill="${background}" font-family="Arial,sans-serif" font-size="17" font-weight="700" letter-spacing="2">CALL / WHATSAPP</text>
    <text x="1370" y="410" text-anchor="middle" fill="${background}" font-family="Arial,sans-serif" font-size="24" font-weight="800">${safePhone.slice(0, 22)}</text>
  </svg>`;
  return svg;
}

export function createAgencyBannerDataUrl(values) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(createAgencyBannerSvg(values));
}

export function createAgencyBannerFile(values) {
  return new File([createAgencyBannerSvg(values)], "agency-banner.svg", { type: "image/svg+xml" });
}

export function AgencyBannerPreview({ templateId, name, location, services, phone, className = "" }) {
  const src = createAgencyBannerDataUrl({ templateId, name, location, services, phone });
  return <img className={className} src={src} alt={`${name || "Agency"} banner preview`} style={{ display: "block", width: "100%", aspectRatio: "16 / 5", objectFit: "cover", borderRadius: 12 }} />;
}
