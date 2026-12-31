import type { Metadata } from "next";
import { Features } from "@/components/about/Features";
import { Founders } from "@/components/about/Founders";
import { Opening } from "@/components/about/Opening";
import { UseCases } from "@/components/about/UseCases";
import { Reveals } from "@/components/motion/Reveals";
import { Footer } from "@/components/site/Footer";
import "@/components/about/about.css";

export const metadata: Metadata = {
  title: "About",
  description:
    "The people building Voctan in India, what goes into every dub, and the classrooms, arenas and studios it is made for.",
  alternates: { canonical: "/about" },
};

/** What every dub has inside, who it is for, and who we are: words on the page itself. No wheel here (the author's choice). */
export default function AboutPage() {
  return (
    <>
      <div aria-hidden className="top-wash pointer-events-none absolute inset-x-0 top-0 h-[110svh]" />

      <main className="relative z-10">
        <Opening />
        <Features />
        <UseCases />
        <Founders />
      </main>
      <Footer />

      <Reveals />
    </>
  );
}
