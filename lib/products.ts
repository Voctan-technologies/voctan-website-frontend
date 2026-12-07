/** The three Voctan products, shared by the home page and the Industries page. */
export type Product = {
  name: string;
  status: { label: string; live: boolean };
  tag: string;
  text: string;
  points: string[];
  /** Languages the voice ring lights while this product is on screen. */
  lit: string[];
};

export const PRODUCT_LIST: Product[] = [
  {
    name: "Studio",
    status: { label: "Private beta", live: true },
    tag: "For recorded video",
    text: "Upload a reel, a short or a lecture. It comes back dubbed in the languages you pick, in your own voice.",
    points: ["Background music kept", "Subtitles included", "Edit and re-voice any line"],
    lit: ["hi", "ta", "bn", "te"],
  },
  {
    name: "Streamer",
    status: { label: "Coming soon", live: false },
    tag: "For creators and teachers",
    text: "Record your voice once, with your consent, and go live. Viewers pick a language and hear you from the first sentence.",
    points: ["Your voice from the first sentence", "Timed to your stream", "Each viewer picks a language"],
    lit: ["hi", "kn", "ml", "mr"],
  },
  {
    name: "Live",
    status: { label: "Coming soon", live: false },
    tag: "For any stream",
    text: "Dub a stream that is already playing, in real time, for the people watching it.",
    points: ["Voice learned from the stream", "Captions in every language", "Translated chat"],
    lit: ["hi", "gu", "pa", "en"],
  },
];
