"use client";

// Six portrait crops from the original agency-banner reference, shared by all templates.
const AGENCY_PHOTO_SPRITE = "data:image/webp;base64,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";

export const AGENCY_BANNER_TEMPLATES = [
  { id: "noir-gold", name: "Elite Escorts", description: "Black and gold" },
  { id: "rose", name: "Dream Girls Agency", description: "Rose and pink" },
  { id: "royal", name: "Royal Escorts Agency", description: "Black and champagne gold" },
  { id: "kenya", name: "Kenya Escorts Agency", description: "Pink and black" },
  { id: "nairobi", name: "Nairobi Girls Agency", description: "Black and gold" },
  { id: "premier", name: "Premier Escorts Agency", description: "Blue and white" },
];

const THEMES = {
  "noir-gold": { bg: "#080808", accent: "#d9ad39", text: "#fff7df", sub: "#f4d98c", photo: 0 },
  rose: { bg: "#fff0f5", accent: "#e83276", text: "#33202a", sub: "#b51c5a", photo: 1 },
  royal: { bg: "#100d0c", accent: "#d9ae4b", text: "#fff9eb", sub: "#f3dca3", photo: 2 },
  kenya: { bg: "#161116", accent: "#f02b83", text: "#fff8fc", sub: "#ff77b1", photo: 3 },
  nairobi: { bg: "#101010", accent: "#e4aa28", text: "#fff8e8", sub: "#f0d27c", photo: 4 },
  premier: { bg: "#f2f7ff", accent: "#174274", text: "#142e50", sub: "#315b8d", photo: 5 },
};

const escapeXml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
}[char]));

export function createAgencyBannerSvg({ templateId = "noir-gold", name, location, services, phone }) {
  const theme = THEMES[templateId] || THEMES["noir-gold"];
  const safeName = escapeXml(name || "YOUR AGENCY").slice(0, 42);
  const safeLocation = escapeXml(location || "Your location").slice(0, 58);
  const serviceText = Array.isArray(services) ? services.join(" • ") : services;
  const safeServices = escapeXml(serviceText || "Select agency services").slice(0, 100);
  const safePhone = escapeXml(phone || "Contact number").slice(0, 24);
  const col = theme.photo % 3;
  const row = Math.floor(theme.photo / 3);
  const photoX = -col * 620;
  const photoY = -row * 775;
  const titleSize = safeName.length > 25 ? 55 : 68;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="500" viewBox="0 0 1600 500">' +
    '<defs><linearGradient id="panel" x1="0" y1="0" x2="1" y2="0"><stop stop-color="' + theme.bg + '" stop-opacity="0"/><stop offset=".18" stop-color="' + theme.bg + '" stop-opacity=".2"/><stop offset=".48" stop-color="' + theme.bg + '" stop-opacity="1"/></linearGradient>' +
    '<linearGradient id="photoFade" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="' + theme.bg + '" stop-opacity=".92"/></linearGradient>' +
    '<clipPath id="photoClip"><rect width="650" height="500"/></clipPath></defs>' +
    '<rect width="1600" height="500" fill="' + theme.bg + '"/>' +
    '<g clip-path="url(#photoClip)"><image x="' + photoX + '" y="' + photoY + '" width="1860" height="1550" preserveAspectRatio="none" xlink:href="' + AGENCY_PHOTO_SPRITE + '"/><rect width="650" height="500" fill="url(#photoFade)"/></g>' +
    '<path d="M650 0H1600V500H650Z" fill="url(#panel)"/><path d="M680 0V500" stroke="' + theme.accent + '" stroke-width="5" opacity=".9"/>' +
    '<text x="755" y="94" fill="' + theme.accent + '" font-family="Arial,sans-serif" font-size="22" font-weight="700" letter-spacing="5">NAIROBIHUB • AGENCY</text>' +
    '<text x="750" y="206" fill="' + theme.text + '" font-family="Georgia,serif" font-size="' + titleSize + '" font-weight="700">' + safeName + '</text>' +
    '<text x="754" y="258" fill="' + theme.sub + '" font-family="Arial,sans-serif" font-size="29" font-weight="600">' + safeLocation + '</text>' +
    '<path d="M754 292H1500" stroke="' + theme.accent + '" stroke-width="2" opacity=".55"/>' +
    '<text x="754" y="340" fill="' + theme.text + '" font-family="Arial,sans-serif" font-size="23" font-weight="600">' + safeServices + '</text>' +
    '<rect x="750" y="384" width="600" height="70" rx="12" fill="' + theme.accent + '"/>' +
    '<text x="780" y="428" fill="' + theme.bg + '" font-family="Arial,sans-serif" font-size="28" font-weight="800">' + safePhone + '</text>' +
    '<text x="1500" y="428" text-anchor="end" fill="' + theme.text + '" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="2">CALL / WHATSAPP</text></svg>';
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
  return <img className={className} src={src} alt={(name || "Agency") + " banner preview"} style={{ display: "block", width: "100%", aspectRatio: "16 / 5", objectFit: "cover", borderRadius: 12 }} />;
}
