// Add or edit colleges here. "code" is what a user must type after choosing the college.
// adminKey is what a college admin types to register (placeholder: ADM-<code>). Change both freely.
// These codes are placeholders YOU control. Change them to whatever you like.
// Photos live in public/colleges/<id>.jpg. Run  node scripts/fetch-college-photos.mjs  to download them.
export const COLLEGES = [
  { id: "lpu", name: "Lovely Professional University", short: "LPU", city: "Phagwara", code: "8001", adminKey: "ADM-8001", accent: "#e8590c", accent2: "#3b1d6e", image: "/colleges/lpu.jpg" },
  { id: "chitkara", name: "Chitkara University", short: "CU", city: "Rajpura", code: "8002", adminKey: "ADM-8002", accent: "#c8102e", accent2: "#1b1b3a", image: "/colleges/chitkara.png" },
  { id: "chandigarh", name: "Chandigarh University", short: "CU", city: "Mohali", code: "8003", adminKey: "ADM-8003", accent: "#8f1d21", accent2: "#14202a", image: "/colleges/chandigarh.jpg" },
  { id: "thapar", name: "Thapar Institute of Engineering and Technology", short: "TIET", city: "Patiala", code: "8004", adminKey: "ADM-8004", accent: "#b5121b", accent2: "#12263f", image: "/colleges/thapar.jpg" },
  { id: "panjab", name: "Panjab University", short: "PU", city: "Chandigarh", code: "8005", adminKey: "ADM-8005", accent: "#1d4ed8", accent2: "#0b1b3d", image: "/colleges/panjab.jpg" },
  { id: "punjabi", name: "Punjabi University", short: "PBI", city: "Patiala", code: "8006", adminKey: "ADM-8006", accent: "#0f766e", accent2: "#102a43", image: "/colleges/punjabi.jpg" },
  { id: "gndu", name: "Guru Nanak Dev University", short: "GNDU", city: "Amritsar", code: "8007", adminKey: "ADM-8007", accent: "#d97706", accent2: "#1e1b4b", image: "/colleges/gndu.jpg" },
  { id: "amity", name: "Amity University", short: "AU", city: "Noida", code: "8008", adminKey: "ADM-8008", accent: "#1e3a8a", accent2: "#0f172a", image: "/colleges/amity.jpg" },
  { id: "iitrpr", name: "IIT Ropar", short: "IITRPR", city: "Rupnagar", code: "8009", adminKey: "ADM-8009", accent: "#2563eb", accent2: "#111827", image: "/colleges/iitrpr.jpg" },
  { id: "manipal", name: "Manipal Academy of Higher Education", short: "MAHE", city: "Manipal", code: "8010", adminKey: "ADM-8010", accent: "#ea580c", accent2: "#1f2937", image: "/colleges/manipal.jpg" },
  { id: "vit", name: "VIT Vellore", short: "VIT", city: "Vellore", code: "8011", adminKey: "ADM-8011", accent: "#7c3aed", accent2: "#0f172a", image: "/colleges/vit.jpg" },
  { id: "bits", name: "BITS Pilani", short: "BITS", city: "Pilani", code: "8012", adminKey: "ADM-8012", accent: "#0369a1", accent2: "#172554", image: "/colleges/bits.jpg" },
];

const SKYLINE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 200' preserveAspectRatio='none'%3E%3Cpath fill='%23ffffff' fill-opacity='.14' d='M0 200V120h80V90h40v30h60V60h50V40l25-20 25 20v20h50v60h70V100h60V70h80v50h70V80h50V50l30-25 30 25v30h60v40h90V90h70v30h80V70h60v50h70v80z'/%3E%3C/svg%3E\")";

// Layers, top to bottom: dark overlay, the photo, a skyline, a colour gradient.
// If the photo file is missing, the skyline and gradient still look good.
// Shown on the college picker before a college is chosen, so it looks like the login page.
export const NEUTRAL_BACKGROUND = { image: "", accent: "#ffffff", accent2: "#dfe5f3" };

export const collegeBackground = (college, { light = false } = {}) => {
  const hasPhoto = Boolean(college.image);
  return {
    backgroundImage: [
      light ? "linear-gradient(rgba(246,248,252,.74), rgba(246,248,252,.92))" : "linear-gradient(rgba(14,8,28,.42), rgba(14,8,28,.78))",
      hasPhoto ? `url(${college.image})` : null,
      SKYLINE,
      `linear-gradient(135deg, ${college.accent}, ${college.accent2})`,
    ].filter(Boolean).join(", "),
    backgroundSize: hasPhoto ? "cover, cover, 100% auto, cover" : "cover, 100% auto, cover",
    backgroundPosition: hasPhoto ? "center, center, bottom, center" : "center, bottom, center",
    backgroundRepeat: "no-repeat",
  };
};
