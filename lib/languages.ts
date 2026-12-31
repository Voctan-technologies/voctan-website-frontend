export type Language = {
  code: string;
  name: string;
  native: string;
  /** "Welcome to today's class." in this language. */
  line: string;
};

/** The language the speaker talks in in the site's drawn demos. */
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
