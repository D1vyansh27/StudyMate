// Gem collection: the first gem is free, then one more gem for every 10 hours of focused study time.
export const HOURS_PER_GEM = 10;

// hues = three colours that make up the opal's shimmer; shape = organic outline of the stone
export const GEMS = [
  { id: "invested", name: "Invested Gem", hues: [95, 150, 50], shape: "48% 52% 46% 54% / 58% 56% 44% 42%" },
  { id: "steadfast", name: "Steadfast Gem", hues: [215, 190, 260], shape: "55% 45% 52% 48% / 52% 58% 42% 48%" },
  { id: "radiant", name: "Radiant Gem", hues: [290, 30, 200], shape: "44% 56% 42% 58% / 66% 62% 38% 34%" },
  { id: "prismatic", name: "Prismatic Gem", hues: [20, 330, 50], shape: "56% 44% 50% 50% / 50% 52% 48% 50%" },
  { id: "legendary", name: "Legendary Gem", hues: [45, 20, 60], shape: "42% 58% 48% 52% / 70% 68% 32% 30%" },
  { id: "persevering", name: "Persevering Gem", hues: [140, 175, 90], shape: "50% 50% 44% 56% / 60% 54% 46% 40%" },
  { id: "resolute", name: "Resolute Gem", hues: [275, 330, 210], shape: "46% 54% 50% 50% / 62% 58% 42% 38%" },
  { id: "empowered", name: "Empowered Gem", hues: [165, 190, 120], shape: "40% 60% 46% 54% / 72% 70% 30% 28%" },
  { id: "awakened", name: "Awakened Gem", hues: [195, 160, 230], shape: "54% 46% 50% 50% / 56% 60% 40% 44%" },
  { id: "mythical", name: "Mythical Gem", hues: [310, 250, 190], shape: "45% 55% 43% 57% / 68% 64% 36% 32%" },
  { id: "fullyear", name: "Full Year Gem", hues: [10, 35, 345], shape: "52% 48% 52% 48% / 58% 58% 42% 42%" },
];

// How many gems a person has earned after studying this many minutes (first one is free).
export const gemsEarned = (totalMinutes) => Math.min(GEMS.length, 1 + Math.floor(totalMinutes / (HOURS_PER_GEM * 60)));

export const formatHours = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h ? `${h}h ${m}m` : `${m}m`;
};
