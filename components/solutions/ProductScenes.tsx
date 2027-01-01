import Image from "next/image";

/*
  What each product does, as one picture (Products.tsx). Each is the photo alone: the photos carry their own screens,
  menus and captions, so nothing is drawn on top (the author, 1 January 2027).
    Studio     a creator at a studio screen with the dubbing app (studio-3)
    Streamer   a microphone in a streaming setup (stream-mic)
    Live       a match on air on a TV, with its language menu and captions (live-tv)

  The photos are in public/products, all three sent by the author on 1 January 2027. (Before them: video and
  microphone for Studio and Streamer, Unsplash NWmotCvFLTc and PMN6wntEQtQ; stadium for Live, Unsplash UxektwAqMVw.)
*/

// on phones the card is tall, so the photo is drawn about 1.5 times the screen wide; a smaller hint loads a blurry file
const SIZES = "(width >= 64rem) 42vw, 155vw";

function Photo({ src }: { src: string }) {
  return (
    <div className="absolute inset-0">
      <Image src={src} alt="" fill sizes={SIZES} className="object-cover" />
    </div>
  );
}

export const StudioScene = () => <Photo src="/products/studio-3.jpg" />;
export const StreamerScene = () => <Photo src="/products/stream-mic.jpg" />;
export const LiveScene = () => <Photo src="/products/live-tv.jpg" />;
