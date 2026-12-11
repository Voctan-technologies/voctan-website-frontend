/** The three Voctan products, shared by the home page and the Industries page. */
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
    text: "Upload your video and create multilingual dubbed versions while preserving the original speaker’s voice.",
    points: ["Background music kept", "Subtitles included", "Edit and re-voice any line"],
    lit: ["hi", "ta", "bn", "te"],
  },
  {
    name: "Streamer",
    title: "Voctan for Streamers",
    status: { label: "Coming soon", live: false },
    tag: "For creators and teachers",
    text: "Let your audience experience your live content in their preferred language, with your voice preserved across language versions.",
    points: ["Your voice from the first sentence", "Timed to your stream", "Each viewer picks a language"],
    lit: ["hi", "kn", "ml", "mr"],
  },
  {
    name: "Live",
    title: "Voctan Live",
    status: { label: "Coming soon", live: false },
    tag: "For any stream",
    text: "Bring multilingual dubbing to existing live streams, helping creators connect with audiences beyond language barriers.",
    points: ["Voice learned from the stream", "Captions in every language", "Translated chat"],
    lit: ["hi", "gu", "pa", "en"],
  },
];
