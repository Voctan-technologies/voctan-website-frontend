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
    who: "Education",
    title: "Teach once, reach every state.",
    text: "Lectures and live classes reach each student in their own language, still in the teacher’s voice. One recording serves every classroom.",
    langs: [
      { code: "ta", native: "தமிழ்" },
      { code: "bn", native: "বাংলা" },
      { code: "mr", native: "मराठी" },
    ],
  },
  {
    id: "gaming",
    icon: Gamepad2,
    who: "Esports and gaming",
    title: "Cast to every region at once.",
    text: "Casters and streamers go live in Telugu, Malayalam and more while they talk, with the hype intact.",
    langs: [
      { code: "te", native: "తెలుగు" },
      { code: "ml", native: "മലയാളം" },
      { code: "en", native: "English" },
    ],
  },
  {
    id: "creators",
    icon: Clapperboard,
    who: "Creators and media",
    title: "One reel, ten audiences.",
    text: "Reels, shorts and highlights come back dubbed, with the music and the captions kept.",
    langs: [
      { code: "gu", native: "ગુજરાતી" },
      { code: "pa", native: "ਪੰਜਾਬੀ" },
      { code: "kn", native: "ಕನ್ನಡ" },
    ],
  },
];
