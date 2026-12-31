import Image from "next/image";
import { RoomVideos } from "@/components/solutions/RoomVideos";
import { Room } from "@/components/art/rooms";
import { ButtonLink } from "@/components/ui/Button";
import { Block, SectionHead } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { INDUSTRY_LIST, roomVideos } from "@/lib/industries";

/** More rooms where one person speaks to many. */
const ALSO = ["News", "Podcasts", "Training", "Public information"];

/**
 * The photo around each video, shown as the quiet grey backdrop of the Studio window above (the author, 30 December:
 * not toned in our purple, but like the Studio's).
 */
const PHOTOS: Record<string, string> = {
  education: "/rooms/class-wide-colour.jpg",
  gaming: "/rooms/arena-wide-colour.jpg",
  creators: "/rooms/studio-wide-colour.jpg",
};

/**
 * Who it is for: three audiences, left and right in turn. Each has real videos and their languages, framed by a
 * photo of its room. One without videos gets its drawn room.
 */
export function Industries() {
  return (
    <Block
      id="who"
      label="Industries"
      // low, so only its top shows under the rows: the section is tall and its words pass over the wheel
      ring={{ at: "x:.5 y:1.72 r:.9 rot:-330 c:0 o:.7", m: "x:.5 y:1.18 r:.55 o:.4 c:0", lit: "all" }}
    >
      <SectionHead
        lines={["Made for classrooms,", "arenas and studios."]}
        lead="Wherever one person speaks to many, everyone hears them in their own language."
      />

      <ol className="mt-14 space-y-20 lg:mt-20 lg:space-y-32">
        {INDUSTRY_LIST.map((c, i) => {
          const videos = roomVideos(c.id);
          return (
            <li
              key={c.id}
              className={cn(
                "grid items-center gap-8 lg:gap-20",
                i % 2 ? "lg:grid-cols-[1fr_1.75fr]" : "lg:grid-cols-[1.75fr_1fr]",
              )}
            >
              <div data-reveal className={cn(i % 2 === 1 && "lg:order-last")}>
                <div className="relative overflow-hidden rounded-[28px] bg-space p-3 sm:p-6 lg:p-7">
                  <Image
                    src={PHOTOS[c.id]}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 800px, 100vw"
                    className="demo-backdrop object-cover"
                  />
                  <span aria-hidden className="demo-grain absolute inset-0" />
                  {videos.length ? (
                    <RoomVideos videos={videos} />
                  ) : (
                    <div className="@container relative aspect-[5/4] overflow-hidden rounded-[1.25rem] sm:aspect-video">
                      <Room id={c.id} />
                    </div>
                  )}
                </div>
              </div>
              <div data-reveal>
                <p className="inline-flex items-center gap-2.5 text-ui font-medium text-violet-700">
                  <c.icon aria-hidden className="size-4.5" />
                  {c.who}
                </p>
                <h3 className="h-display mt-5 text-h3 text-ink">{c.title}</h3>
                <p className="mt-4 max-w-md text-pretty text-muted">{c.text}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div data-reveal className="mt-24 text-center lg:mt-40">
        <h3 className="text-lead text-muted">Also a fit for</h3>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:gap-x-9">
          {ALSO.map((who, i) => (
            <li key={who} className="flex items-center gap-6 lg:gap-9">
              {i > 0 ? (
                // the logo's three voice bars, as the comma between them
                <span aria-hidden className="flex items-center gap-[3px] text-violet-400 max-sm:hidden">
                  <i className="h-3 w-[3px] rounded-full bg-current" />
                  <i className="h-6 w-[3px] rounded-full bg-current" />
                  <i className="h-3 w-[3px] rounded-full bg-current" />
                </span>
              ) : null}
              <span className="h-display text-h4 text-ink lg:text-h3">{who}</span>
            </li>
          ))}
        </ul>
        <ButtonLink href="/pricing" variant="ghost-dark" className="mt-12">
          See the plans
        </ButtonLink>
      </div>
    </Block>
  );
}
