import { Plus } from "lucide-react";

/** Questions that open one by one. Used on the home page and the Pricing page. */
export function Questions({ items }: { items: Array<{ q: string; a: string }> }) {
  return (
    <div data-reveal className="divide-y divide-ink/[0.08] border-y border-ink/[0.08]">
      {items.map((item) => (
        <details key={item.q} className="faq group">
          <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-lead lg:py-7 font-medium text-ink">
            {item.q}
            <span className="faq-icon grid size-8 flex-none place-items-center rounded-full bg-white text-ink ring-1 ring-ink/8 transition-all duration-300 group-hover:bg-violet-100">
              <Plus aria-hidden className="size-4" />
            </span>
          </summary>
          <p className="max-w-xl pr-12 pb-6 leading-relaxed text-pretty text-muted">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
