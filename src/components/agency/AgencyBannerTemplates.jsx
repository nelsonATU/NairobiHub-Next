"use client";

// Six portrait photographs are embedded as a 3 × 2 sprite. Each template uses
// its own crop and composition; copy is always rendered live from agency data.
const AGENCY_PHOTO_SPRITE = "data:image/webp;base64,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";
 
export const AGENCY_BANNER_TEMPLATES = [
  { id: "noir-gold", name: "Elite Escorts", description: "Black and gold • luxury editorial" },
  { id: "rose", name: "Dream Girls Agency", description: "Blush pink • soft glamour" },
  { id: "royal", name: "Royal Escorts Agency", description: "Midnight black • champagne gold" },
  { id: "kenya", name: "Kenya Escorts Agency", description: "Rose pink • bold contrast" },
  { id: "nairobi", name: "Nairobi Girls Agency", description: "Onyx black • gold details" },
  { id: "premier", name: "Premier Escorts Agency", description: "Blue • white premium" },
];

const THEMES = {
  "noir-gold": { bg: "#090909", accent: "#d8ad43", text: "#fff8e8", sub: "#e9d39c", photo: 0, style: "elite" },
  rose: { bg: "#fff3f6", accent: "#d92f78", text: "#35212a", sub: "#a9235d", photo: 1, style: "dream" },
  royal: { bg: "#100d0b", accent: "#d6b46a", text: "#fff9ec", sub: "#e8d7b0", photo: 2, style: "royal" },
  kenya: { bg: "#1b1118", accent: "#f04b91", text: "#fff8fc", sub: "#ff9ac4", photo: 3, style: "kenya" },
  nairobi: { bg: "#0b0b0b", accent: "#d9a72e", text: "#fff8e7", sub: "#f1d68b", photo: 4, style: "nairobi" },
  premier: { bg: "#f1f6fd", accent: "#285b91", text: "#142d49", sub: "#416d9d", photo: 5, style: "premier" },
};

const esc = (value = "") => String(value).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
}[c]));

function text(value, x, y, size, fill, family = "Arial,sans-serif", weight = 600, extra = "") {
  return '<text x="' + x + '" y="' + y + '" fill="' + fill + '" font-family="' + family + '" font-size="' + size + '" font-weight="' + weight + '" ' + extra + '>' + value + '</text>';
}

function photoLayer(index, layout) {
  const col = index % 3;
  const row = Math.floor(index / 3);
  const x = -col * 620;
  const y = -row * 775;
  if (layout === "arch") {
    return '<defs><clipPath id="photo"><path d="M0 500V190C0 35 110 0 260 0S520 35 520 190V500Z"/></clipPath></defs><g clip-path="url(#photo)"><image href="' + AGENCY_PHOTO_SPRITE + '" xlink:href="' + AGENCY_PHOTO_SPRITE + '"' x="' + x + '" y="' + y + '" width="1860" height="1550" preserveAspectRatio="none"/></g>';
  }
  if (layout === "circle") {
    return '<defs><clipPath id="photo"><circle cx="300" cy="250" r="238"/></clipPath></defs><g clip-path="url(#photo)"><image href="' + AGENCY_PHOTO_SPRITE + '" xlink:href="' + AGENCY_PHOTO_SPRITE + '"' x="' + (x - 40) + '" y="' + (y - 100) + '" width="1860" height="1550" preserveAspectRatio="none"/></g><circle cx="300" cy="250" r="242" fill="none" stroke="#d6b46a" stroke-width="8"/>';
  }
  if (layout === "diagonal") {
    return '<defs><clipPath id="photo"><path d="M0 0H570L760 500H0Z"/></clipPath></defs><g clip-path="url(#photo)"><image href="' + AGENCY_PHOTO_SPRITE + '" xlink:href="' + AGENCY_PHOTO_SPRITE + '"' x="' + x + '" y="' + y + '" width="1860" height="1550" preserveAspectRatio="none"/></g>';
  }
  if (layout === "right") {
    return '<defs><clipPath id="photo"><path d="M1030 0H1600V500H900Z"/></clipPath></defs><g clip-path="url(#photo)"><image href="' + AGENCY_PHOTO_SPRITE + '" xlink:href="' + AGENCY_PHOTO_SPRITE + '"' x="' + x + '" y="' + y + '" width="1860" height="1550" preserveAspectRatio="none"/></g>';
  }
  return '<defs><clipPath id="photo"><rect x="0" y="0" width="610" height="500" rx="0"/></clipPath></defs><g clip-path="url(#photo)"><image href="' + AGENCY_PHOTO_SPRITE + '" xlink:href="' + AGENCY_PHOTO_SPRITE + '"' x="' + x + '" y="' + y + '" width="1860" height="1550" preserveAspectRatio="none"/></g>';
}

function renderBanner({ templateId, name, location, services, phone }) {
  const theme = THEMES[templateId] || THEMES["noir-gold"];
  const title = esc((name || "YOUR AGENCY").slice(0, 34));
  const place = esc((location || "Your location").slice(0, 52));
  const serviceList = (Array.isArray(services) ? services : String(services || "").split("•")).map(s => String(s).trim()).filter(Boolean).slice(0, 5);
  const contact = esc((phone || "Contact number").slice(0, 24));
  const servicePills = serviceList.length
    ? serviceList.map((s, i) => '<rect x="' + (750 + (i % 3) * 245) + '" y="' + (315 + Math.floor(i / 3) * 48) + '" width="225" height="36" rx="18" fill="' + theme.accent + '" fill-opacity=".16" stroke="' + theme.accent + '" stroke-opacity=".65"/>' + text(esc(s.slice(0, 25)), 862 + (i % 3) * 245, 339 + Math.floor(i / 3) * 48, 17, theme.text, "Arial,sans-serif", 600, 'text-anchor="middle"'))
    : [text("Select services to display them here", 760, 350, 19, theme.sub, "Arial,sans-serif", 500)];

  let artwork = "";
  if (theme.style === "elite") {
    artwork = photoLayer(theme.photo, "arch") +
      '<rect x="570" width="1030" height="500" fill="#090909"/><path d="M610 0H1600V500H610Z" fill="url(#fade)"/>' +
      '<path d="M640 32H1568V468H640Z" fill="none" stroke="#d8ad43" stroke-width="2"/><path d="M660 32V468" stroke="#d8ad43" stroke-width="5"/>' +
      text("♛  ELITE COLLECTION", 720, 92, 22, theme.accent, "Georgia,serif", 700, 'letter-spacing="5"') +
      text(title, 715, 190, 61, theme.text, "Georgia,serif", 700, 'textLength="800" lengthAdjust="spacingAndGlyphs"') +
      text(place, 720, 245, 28, theme.sub) +
      '<path d="M720 275H1515" stroke="' + theme.accent + '" opacity=".55"/>' +
      servicePills.join("") +
      '<rect x="720" y="415" width="795" height="48" rx="4" fill="' + theme.accent + '"/>' +
      text(contact, 750, 447, 25, "#17120a", "Arial,sans-serif", 800) +
      text("CALL / WHATSAPP", 1480, 447, 16, "#17120a", "Arial,sans-serif", 800, 'text-anchor="end" letter-spacing="2"');
  } else if (theme.style === "dream") {
    artwork = '<rect width="1600" height="500" fill="#fff3f6"/>' + photoLayer(theme.photo, "right") +
      '<path d="M0 0H1010L890 500H0Z" fill="#fff3f6"/><path d="M55 55H840" stroke="#e8a5bd" stroke-width="2"/>' +
      text("♡  DREAM GIRLS", 80, 110, 24, theme.accent, "Georgia,serif", 700, 'letter-spacing="4"') +
      text(title, 75, 205, 60, theme.text, "Georgia,serif", 700, 'textLength="760" lengthAdjust="spacingAndGlyphs"') +
      text(place, 82, 258, 27, theme.sub) +
      text("OUR SERVICES", 82, 310, 16, theme.accent, "Arial,sans-serif", 800, 'letter-spacing="2"') +
      servicePills.join("") +
      '<rect x="80" y="420" width="730" height="48" rx="24" fill="#d92f78"/>' +
      text(contact, 110, 452, 24, "#ffffff", "Arial,sans-serif", 800) +
      text("♡", 780, 455, 30, "#ffffff", "Arial,sans-serif", 700);
  } else if (theme.style === "royal") {
    artwork = '<rect width="1600" height="500" fill="#100d0b"/>' + photoLayer(theme.photo, "circle") +
      '<path d="M610 35H1545V465H610Z" fill="none" stroke="#d6b46a" stroke-width="2"/>' +
      text("ROYAL  •  PRIVATE COLLECTION", 680, 95, 20, theme.accent, "Georgia,serif", 700, 'letter-spacing="4"') +
      text(title, 675, 190, 59, theme.text, "Georgia,serif", 700, 'textLength="820" lengthAdjust="spacingAndGlyphs"') +
      text(place, 682, 245, 27, theme.sub) +
      text("EXPERIENCE & SERVICES", 682, 294, 16, theme.accent, "Arial,sans-serif", 700, 'letter-spacing="2"') +
      servicePills.join("") +
      '<path d="M680 420H1515" stroke="#d6b46a" stroke-width="2"/>' +
      text(contact, 685, 455, 25, theme.text, "Arial,sans-serif", 700) +
      text("CONTACT", 1500, 455, 17, theme.accent, "Arial,sans-serif", 700, 'text-anchor="end" letter-spacing="3"');
  } else if (theme.style === "kenya") {
    artwork = '<rect width="1600" height="500" fill="#1b1118"/>' + photoLayer(theme.photo, "diagonal") +
      '<path d="M760 0H1600V500H760Z" fill="#1b1118"/><path d="M760 0L930 500" stroke="#f04b91" stroke-width="8"/>' +
      text("KENYA  /  AGENCY", 990, 95, 20, theme.accent, "Arial,sans-serif", 800, 'letter-spacing="5"') +
      text(title, 985, 190, 57, theme.text, "Arial,sans-serif", 800, 'textLength="540" lengthAdjust="spacingAndGlyphs"') +
      text(place, 992, 245, 27, theme.sub) +
      text("AVAILABLE SERVICES", 992, 294, 16, theme.accent, "Arial,sans-serif", 800, 'letter-spacing="2"') +
      servicePills.join("") +
      '<rect x="985" y="420" width="540" height="48" rx="8" fill="#f04b91"/>' +
      text(contact, 1015, 452, 24, "#1b1118", "Arial,sans-serif", 800);
  } else if (theme.style === "nairobi") {
    artwork = '<rect width="1600" height="500" fill="#0b0b0b"/>' + photoLayer(theme.photo, "normal") +
      '<path d="M610 0H1600V500H610Z" fill="#0b0b0b"/><path d="M610 0L720 500" stroke="#d9a72e" stroke-width="3"/>' +
      text("NAIROBI  •  EXCLUSIVE AGENCY", 760, 88, 20, theme.accent, "Arial,sans-serif", 800, 'letter-spacing="4"') +
      text(title, 755, 185, 58, theme.text, "Georgia,serif", 700, 'textLength="770" lengthAdjust="spacingAndGlyphs"') +
      text(place, 762, 240, 26, theme.sub) +
      '<path d="M760 270H1510" stroke="#d9a72e" opacity=".55"/>' +
      servicePills.join("") +
      '<rect x="755" y="420" width="760" height="48" rx="3" fill="#d9a72e"/>' +
      text(contact, 785, 452, 24, "#15110a", "Arial,sans-serif", 800) +
      text("CALL / WHATSAPP", 1485, 452, 15, "#15110a", "Arial,sans-serif", 800, 'text-anchor="end" letter-spacing="2"');
  } else {
    artwork = '<rect width="1600" height="500" fill="#f1f6fd"/>' + photoLayer(theme.photo, "right") +
      '<path d="M0 0H1050L920 500H0Z" fill="#f1f6fd"/><path d="M55 45H900V455H55Z" fill="none" stroke="#285b91" stroke-width="2"/>' +
      text("PREMIER  /  AGENCY DIRECTORY", 95, 105, 20, theme.accent, "Arial,sans-serif", 800, 'letter-spacing="4"') +
      text(title, 90, 200, 58, theme.text, "Georgia,serif", 700, 'textLength="760" lengthAdjust="spacingAndGlyphs"') +
      text(place, 98, 252, 27, theme.sub) +
      text("FEATURED SERVICES", 98, 305, 16, theme.accent, "Arial,sans-serif", 800, 'letter-spacing="2"') +
      servicePills.join("") +
      '<rect x="95" y="420" width="760" height="48" rx="4" fill="#285b91"/>' +
      text(contact, 125, 452, 24, "#ffffff", "Arial,sans-serif", 800);
  }

  const svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="500" viewBox="0 0 1600 500"><defs><linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#090909" stop-opacity="0"/><stop offset="1" stop-color="#090909"/></linearGradient></defs>' + artwork + '</svg>';
  return svg;
}

export function createAgencyBannerSvg(values) {
  return renderBanner(values || {});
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
