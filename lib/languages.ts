export type Language = {
  code: string;
  name: string;
  native: string;
  /** "Welcome to today's class." in this language. */
  line: string;
};

/** The language the speaker talks in on the home page demo. */
export const SOURCE: Language = {
  code: "hi",
  name: "Hindi",
  native: "हिन्दी",
  line: "आज की क्लास में आपका स्वागत है।",
};

/** The nine languages a Hindi speaker can be dubbed into. */
export const TARGETS: Language[] = [
  { code: "ta", name: "Tamil", native: "தமிழ்", line: "இன்றைய வகுப்பிற்கு வரவேற்கிறோம்." },
  { code: "bn", name: "Bengali", native: "বাংলা", line: "আজকের ক্লাসে আপনাদের স্বাগত।" },
  { code: "te", name: "Telugu", native: "తెలుగు", line: "ఈరోజు క్లాస్‌కి స్వాగతం." },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", line: "ಇಂದಿನ ತರಗತಿಗೆ ಸ್ವಾಗತ." },
  { code: "ml", name: "Malayalam", native: "മലയാളം", line: "ഇന്നത്തെ ക്ലാസിലേക്ക് സ്വാഗതം." },
  { code: "mr", name: "Marathi", native: "मराठी", line: "आजच्या वर्गात तुमचे स्वागत आहे." },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી", line: "આજના ક્લાસમાં તમારું સ્વાગત છે." },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", line: "ਅੱਜ ਦੀ ਕਲਾਸ ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ।" },
  { code: "en", name: "English", native: "English", line: "Welcome to today’s class." },
];

export const ALL_LANGUAGES: Language[] = [SOURCE, ...TARGETS];

/**
 * The language spectrum: one hue per language, for small deliberate accents
 * (stickers, tile tints, product art). tint is a wash, mid the accent, deep
 * the ink on a tint. Never for body text, buttons or large flat fills.
 */
export type Hue = { tint: string; mid: string; deep: string };

export const SPECTRUM: Record<string, Hue> = {
  hi: { tint: "#eeebfa", mid: "#8b7fd6", deep: "#4b3f99" }, // violet
  ta: { tint: "#fbeaf0", mid: "#d9739a", deep: "#8e2f55" }, // rose
  bn: { tint: "#fdeee4", mid: "#e8875a", deep: "#9a4519" }, // orange
  te: { tint: "#fbf3df", mid: "#d9a63e", deep: "#7f5a0e" }, // amber
  kn: { tint: "#eaf5e6", mid: "#7db36a", deep: "#3b6b2c" }, // green
  ml: { tint: "#e3f4f1", mid: "#4fae9f", deep: "#1e6157" }, // teal
  mr: { tint: "#e5f1fa", mid: "#5e9fd3", deep: "#24598a" }, // sky
  gu: { tint: "#e9ebfa", mid: "#6c7bd9", deep: "#2f3a8f" }, // indigo
  pa: { tint: "#f7e8f6", mid: "#c06bb8", deep: "#6f2a68" }, // magenta
  en: { tint: "#ecedf1", mid: "#7c8197", deep: "#3b3f52" }, // slate
};

/** A hue as the CSS custom properties the tiles read (--tint, --mid, --deep). */
export function hueVars(code: string) {
  const h = SPECTRUM[code] ?? SPECTRUM.hi;
  return { "--tint": h.tint, "--mid": h.mid, "--deep": h.deep };
}
