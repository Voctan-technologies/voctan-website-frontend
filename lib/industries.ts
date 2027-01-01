import { Clapperboard, Gamepad2, GraduationCap, type LucideIcon } from "lucide-react";
import { canShow } from "@/lib/clips";

/** Who Voctan is for, shared by the Home, Solutions and About pages. */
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

/**
 * A real clip and one dub of it, for the Solutions page. To add one: run scripts/makeResult.mjs, which fills a folder
 * with video.mp4, poster.jpg and one <code>.m4a per language.
 */
export type RoomVideo = {
  /** what the video shows, read out by screen readers */
  label: string;
  /** who is seen and heard, named in the note on the clip (components/ui/ClipNote) */
  credit: string;
  /** under public/, starting with a slash */
  folder: string;
  /** the languages, in the order shown: the original first, then the dubs */
  voices: string[];
  /** the dub that is picked at first */
  voice: string;
  /** where the speaker's face is, so a closed slice shows it (CSS object-position) */
  face: string;
  /**
   * true only when we may show this video in public: we own it or have permission, and the speaker agreed to
   * the dub. Until then it shows under `npm run dev` only, and a real build shows the drawn room in its place.
   */
  isCleared: boolean;
};

const ROOM_VIDEOS: Record<string, RoomVideo[]> = {
  education: [
    {
      label: "A physics teacher explains length contraction at the blackboard",
      credit: "H. C. Verma",
      folder: "/dev-preview/rooms/physics-class",
      voices: ["hi", "ta", "te", "bn", "pa", "en"],
      voice: "ta",
      face: "41% 6%",
      isCleared: false,
    },
    {
      label: "A lecturer holds a heavy pendulum ball right under their chin",
      credit: "Walter Lewin",
      folder: "/dev-preview/rooms/lecture",
      voices: ["en", "hi", "ta", "te", "bn", "pa"],
      voice: "hi",
      face: "25% 23%",
      isCleared: false,
    },
  ],
  // real TV footage (1 January 2027), not game play: cleared only with the rights holder's permission
  gaming: [
    {
      label: "Two Formula 1 cars fight for a place into a corner, with the TV commentary",
      credit: "Formula 1 TV broadcast",
      folder: "/dev-preview/rooms/race",
      voices: ["en", "hi", "ta", "te", "bn", "pa"],
      voice: "hi",
      face: "55% 40%",
      isCleared: false,
    },
    {
      label: "A World Cup football match, with the TV commentary",
      credit: "FIFA World Cup 2026 TV broadcast",
      folder: "/dev-preview/rooms/match",
      voices: ["en", "hi", "ta", "te", "bn", "pa"],
      voice: "hi",
      face: "55% 45%",
      isCleared: false,
    },
  ],
  creators: [
    {
      label: "A streamer takes on a robot in a long jump contest",
      credit: "IShowSpeed",
      folder: "/dev-preview/rooms/challenge",
      voices: ["en", "hi", "ta", "te", "bn", "pa"],
      voice: "hi",
      face: "41% 31%",
      isCleared: false,
    },
    {
      label: "Two people talk on a podcast",
      credit: "Raj Shamani and Ashneer Grover",
      folder: "/dev-preview/rooms/podcast",
      // no Tamil yet: the file sent as Tamil is Hindi again
      voices: ["hi", "en", "te", "bn", "pa"],
      voice: "en",
      face: "19% 29%",
      isCleared: false,
    },
    {
      label: "A presenter tells the story of the Titanic",
      credit: "Dhruv Rathee",
      folder: "/dev-preview/rooms/explainer",
      voices: ["hi", "bn", "ta", "te", "pa", "en"],
      voice: "bn",
      face: "50% 16%",
      isCleared: false,
    },
  ],
};

/** The videos we may show for one audience. Empty when there are none. */
export const roomVideos = (id: string) => (ROOM_VIDEOS[id] ?? []).filter(canShow);
