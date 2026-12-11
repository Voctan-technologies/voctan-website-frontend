import { Clapperboard, Gamepad2, GraduationCap, type LucideIcon } from "lucide-react";

/** Who Voctan is for, shared by the home page and the Industries page. */
export type Industry = {
  id: string;
  icon: LucideIcon;
  who: string;
  title: string;
  text: string;
  /** A few of the languages this audience asks for, shown as chips. */
  langs: Array<{ code: string; native: string }>;
};

export const INDUSTRY_LIST: Industry[] = [
  {
    id: "education",
    icon: GraduationCap,
    who: "Education & Learning",
    title: "Teach once, reach every state.",
    text: "Make educational content accessible to learners across language barriers. Deliver lectures and learning resources in multiple languages while retaining the original speaker’s voice.",
    langs: [
      { code: "ta", native: "தமிழ்" },
      { code: "bn", native: "বাংলা" },
      { code: "mr", native: "मराठी" },
    ],
  },
  {
    id: "gaming",
    icon: Gamepad2,
    who: "Gaming & Esports",
    title: "Cast to every region at once.",
    text: "Bring gaming streams, commentary and creator content to a wider audience through multilingual voice dubbing that retains the creator’s voice and personality.",
    langs: [
      { code: "te", native: "తెలుగు" },
      { code: "ml", native: "മലയാളം" },
      { code: "en", native: "English" },
    ],
  },
  {
    id: "creators",
    icon: Clapperboard,
    who: "Creators & Media",
    title: "One reel, ten audiences.",
    text: "Expand your content’s reach across language markets. Dub videos, podcasts and other media while maintaining the original speaker’s voice identity.",
    langs: [
      { code: "gu", native: "ગુજરાતી" },
      { code: "pa", native: "ਪੰਜਾਬੀ" },
      { code: "kn", native: "ಕನ್ನಡ" },
    ],
  },
];
