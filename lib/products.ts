/** The three Voctan products, shared by the Solutions page and the footer. */
export type Product = {
  /** The short name: the voice ring's label and the key for each product's picture. */
  name: string;
  /** The full name, as the headings show it. */
  title: string;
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
    title: "Voctan Studio",
    status: { label: "Private beta", live: true },
    tag: "For recorded video",
    text: "Upload one video. Get it back in ten languages, still in your own voice.",
    points: ["For videos you have recorded", "Music and sounds kept", "A finished video in each language"],
    lit: ["hi", "ta", "bn", "te"],
  },
  {
    name: "Streamer",
    title: "Voctan for Streamers",
    status: { label: "Coming soon", live: false },
    tag: "For creators and teachers",
    text: "Go live and speak as you always do. Every viewer hears you in their own language, in your voice.",
    points: ["For creators and teachers who go live", "Timed to your stream", "Each viewer picks a language"],
    lit: ["hi", "kn", "ml", "mr"],
  },
  {
    name: "Live",
    title: "Voctan Live",
    status: { label: "Coming soon", live: false },
    tag: "For any stream",
    text: "Add languages to a stream that is already on air. Viewers pick one and follow along.",
    points: ["For matches, shows and events", "Captions in every language", "Translated chat"],
    lit: ["hi", "gu", "pa", "en"],
  },
];
