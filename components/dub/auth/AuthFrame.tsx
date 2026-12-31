import { Suspense, type ReactNode } from "react";
import { AuthBackdrop } from "./AuthBackdrop";
import { AuthStory } from "./AuthStory";

/**
 * The page around every sign-in form. From 1024 px up a window in the middle of the page, over our background: the
 * charcoal panel on the left (AuthStory) and the form on the right. Phones show the form alone.
 */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate min-h-dvh lg:grid lg:place-items-center lg:p-8">
      <AuthBackdrop />
      <div className="lg:grid lg:w-full lg:max-w-[64rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-2 lg:rounded-[2.5rem] lg:bg-white lg:p-2 lg:shadow-[0_40px_80px_-40px_rgb(39_40_65/0.45),0_0_0_1px_rgb(31_30_38/0.06)]">
        <AuthStory />
        <div className="relative">
          <Suspense>{children}</Suspense>
        </div>
      </div>
      {/* preview mode (lib/preview.ts): written out so a production build drops it */}
      {process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DUB_PREVIEW !== "off" ? (
        <p className="relative mx-auto mb-4 w-fit max-w-[90%] rounded-2xl bg-amber-50 px-3 py-1.5 text-center text-caption text-amber-900 ring-1 ring-amber-200 lg:absolute lg:inset-x-0 lg:bottom-3 lg:mb-0">
          Sample data, dev only. Any email works. free@, google@, new@ and limit@ show more, see lib/preview.ts.
        </p>
      ) : null}
    </div>
  );
}
