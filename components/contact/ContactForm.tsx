"use client";

import { ArrowUpRight, Check, ChevronDown, Copy, LoaderCircle, Mail, TriangleAlert } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { sendContact } from "@/app/contact/actions";
import { liveRing, setRing } from "@/components/motion/ringBus";
import { SiteLink } from "@/components/site/Nav";
import { cn } from "@/lib/cn";
import { isEmail, LIMITS, PUBLISH, REQUESTS, TOPICS, type ContactInput, type Topic } from "@/lib/contact";
import { COUNTRIES, countryByIso, DEFAULT_COUNTRY, isPhone, phoneDigits } from "@/lib/dialCodes";
import { ALL_LANGUAGES } from "@/lib/languages";
import { legal, site } from "@/lib/site";

const ALL_CODES = ALL_LANGUAGES.map((l) => l.code);

const PLACEHOLDER: Record<Topic, string> = {
  access: "A line about your channel, course or stream, and who watches it.",
  privacy: "Tell us what you need. We may ask you to confirm it is you.",
  other: "What would you like to ask?",
};

const input =
  "w-full rounded-2xl border border-ink/10 bg-white px-4 text-[0.98rem] text-ink transition-[border-color,box-shadow] placeholder:text-faint focus:border-violet-400 focus:ring-4 focus:ring-violet-200/60 focus:outline-none";

function Chip({
  type,
  name,
  checked,
  onChange,
  required,
  children,
}: {
  type: "radio" | "checkbox";
  name: string;
  checked: boolean;
  onChange: () => void;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="cursor-pointer">
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={onChange}
        required={required}
        className="peer sr-only"
      />
      <span
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[0.9rem] transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-offset-2",
          checked
            ? "border-transparent bg-charcoal text-white"
            : "border-ink/10 bg-white text-ink-soft hover:border-ink/25 hover:text-ink",
        )}
      >
        {children}
      </span>
    </label>
  );
}

function Group({ legend, hint, children }: { legend: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink">
        {legend}
        {hint ? <span className="ml-2 font-normal text-faint">{hint}</span> : null}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function TextField({
  label,
  optional,
  className,
  ...props
}: { label: string; optional?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={cn("block", className)}>
      <span className="text-sm font-medium text-ink">
        {label} {optional ? <span className="font-normal text-faint">optional</span> : null}
      </span>
      <input {...props} className={cn(input, "mt-2 h-12")} />
    </label>
  );
}

/**
 * Phone number with its country code. The code is a native select (so it works
 * with keyboards, screen readers and phone pickers) laid invisibly over a short
 * "IN +91" label; the list itself shows full country names.
 */
function PhoneField({
  country,
  onCountry,
  phone,
  onPhone,
}: {
  country: string;
  onCountry: (iso: string) => void;
  phone: string;
  onPhone: (v: string) => void;
}) {
  const c = countryByIso(country) ?? countryByIso(DEFAULT_COUNTRY)!;
  return (
    <div>
      <span id="phone-label" className="text-sm font-medium text-ink">
        Phone
      </span>
      <div className="mt-2 flex h-12 rounded-2xl border border-ink/10 bg-white transition-[border-color,box-shadow] focus-within:border-violet-400 focus-within:ring-4 focus-within:ring-violet-200/60">
        <label className="relative flex flex-none items-center gap-1.5 border-r border-ink/10 pr-3 pl-4 text-[0.95rem] text-ink">
          <span className="sr-only">Country code</span>
          <span aria-hidden className="font-medium">
            {c.iso} <span className="text-ink-soft">+{c.dial}</span>
          </span>
          <ChevronDown aria-hidden className="size-4 text-faint" />
          <select
            value={c.iso}
            onChange={(e) => onCountry(e.target.value)}
            autoComplete="tel-country-code"
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            {COUNTRIES.map((x) => (
              <option key={x.iso} value={x.iso}>
                {x.name} (+{x.dial})
              </option>
            ))}
          </select>
        </label>
        <input
          type="tel"
          inputMode="tel"
          required
          aria-labelledby="phone-label"
          autoComplete="tel-national"
          maxLength={LIMITS.phone}
          placeholder={c.iso === "IN" ? "98765 43210" : "Phone number"}
          value={phone}
          onChange={(e) => onPhone(e.target.value)}
          className="min-w-0 flex-1 rounded-r-2xl bg-transparent px-4 text-[0.98rem] text-ink placeholder:text-faint focus:outline-none"
        />
      </div>
    </div>
  );
}

type Status =
  | { state: "idle" }
  | { state: "sent"; name: string; email: string }
  | { state: "failed"; error: string; fallback: boolean };

/**
 * Sends through the server (app/contact/actions.ts, Zoho SMTP). If sending
 * fails on our side, the visitor can still send the same message from their
 * own email app. Languages they pick light up on the voice ring.
 */
export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const lit = useRef<string[]>(ALL_CODES);
  const startedAt = useRef(0);
  const [topic, setTopic] = useState<Topic>("access");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [phone, setPhone] = useState("");
  const [org, setOrg] = useState("");
  const [publish, setPublish] = useState<string[]>([]);
  const [langs, setLangs] = useState<string[]>([]);
  const [request, setRequest] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [copied, setCopied] = useState(false);
  const [pending, startTransition] = useTransition();

  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // Next keeps this page alive after you leave it; come back to the form, not an old "sent" note
  useLayoutEffect(() => () => setStatus((s) => (s.state === "sent" ? { state: "idle" } : s)), []);

  // the ring shows the languages you picked, or all ten until you pick any
  useEffect(() => {
    lit.current = topic === "access" && langs.length ? langs : ALL_CODES;
    setRing({ lit: lit.current });
  }, [topic, langs]);

  useEffect(() => {
    const stop = form.current?.closest("[data-ring]");
    if (stop) liveRing(stop, () => ({ label: "", sub: "", lit: lit.current }));
  }, []);

  /** The same message as a ready-to-send email, for when the server cannot send it. */
  const fallback = () => {
    const t = TOPICS.find((x) => x.id === topic)!;
    const subject = `${t.label}: ${name.trim()}`;
    const facts: [string, string][] = [
      ["Name", name.trim()],
      ["Phone", `+${countryByIso(country)?.dial ?? ""} ${phoneDigits(phone)}`],
      ["Organisation or channel", org.trim()],
    ];
    if (topic === "access") {
      facts.push(["What I publish", publish.join(", ")]);
      facts.push([
        "Languages I need",
        ALL_LANGUAGES.filter((l) => langs.includes(l.code))
          .map((l) => l.name)
          .join(", "),
      ]);
    }
    if (topic === "privacy") facts.push(["Request", request]);
    const body = [
      "Hi Voctan team,",
      "",
      ...(message.trim() ? [message.trim(), ""] : []),
      ...facts.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    ].join("\n");
    return {
      text: `To: ${site.email}\nSubject: ${subject}\n\n${body}`,
      href: `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
    };
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fallback().text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const submit = () => {
    if (!isEmail(email.trim())) {
      setStatus({ state: "failed", error: "Please check your email address.", fallback: false });
      return;
    }
    if (!isPhone(countryByIso(country)?.dial ?? "", phoneDigits(phone))) {
      setStatus({ state: "failed", error: "Please check your phone number.", fallback: false });
      return;
    }
    const payload: ContactInput = {
      topic,
      name,
      email,
      country,
      phone,
      org,
      publish,
      langs: topic === "access" ? langs : [],
      request: topic === "privacy" ? request : "",
      message,
      website,
      startedAt: startedAt.current,
    };
    startTransition(async () => {
      try {
        const res = await sendContact(payload);
        if (res.ok) {
          setStatus({ state: "sent", name: name.trim().split(/\s+/)[0], email: email.trim() });
          setMessage("");
          setPublish([]);
          setLangs([]);
          setRequest("");
        } else {
          setStatus({ state: "failed", error: res.error, fallback: Boolean(res.fallback) });
        }
      } catch {
        setStatus({ state: "failed", error: "We could not reach our server.", fallback: true });
      }
    });
  };

  const card =
    "relative rounded-[28px] border border-white bg-white/80 p-6 shadow-[0_30px_70px_-40px_rgb(40_40_80/0.5)] backdrop-blur-xl sm:p-8";

  if (status.state === "sent") {
    return (
      <div className={card} role="status">
        <span className="charcoal grid size-12 place-items-center rounded-2xl">
          <Check aria-hidden strokeWidth={2.4} className="size-5" />
        </span>
        <p className="h-display mt-6 text-[1.7rem] text-ink">Message sent.</p>
        <p className="mt-3 max-w-md leading-relaxed text-pretty text-muted">
          Thank you{status.name ? `, ${status.name}` : ""}. It is with the Voctan team now, and we will reply to{" "}
          <span className="font-medium text-ink">{status.email}</span>.
        </p>
        <button
          type="button"
          onClick={() => setStatus({ state: "idle" })}
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 px-5 text-[0.92rem] font-medium text-ink transition-colors hover:bg-ink/5"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      ref={form}
      aria-label="Contact form"
      aria-busy={pending}
      className={card}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      {/* people never see this; bots fill it in */}
      <div aria-hidden className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      <div className="space-y-6">
        <Group legend="What is it about?">
          {TOPICS.map((t) => (
            <Chip key={t.id} type="radio" name="topic" checked={topic === t.id} onChange={() => setTopic(t.id)}>
              {t.label}
            </Chip>
          ))}
        </Group>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Your name"
            required
            autoComplete="name"
            maxLength={LIMITS.name}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            label="Your email"
            type="email"
            required
            autoComplete="email"
            maxLength={LIMITS.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <PhoneField country={country} onCountry={setCountry} phone={phone} onPhone={setPhone} />
          <TextField
            label="Organisation or channel"
            optional
            autoComplete="organization"
            maxLength={LIMITS.org}
            value={org}
            onChange={(e) => setOrg(e.target.value)}
          />
        </div>

        {topic === "access" ? (
          <>
            <Group legend="What do you publish?" hint="pick any">
              {PUBLISH.map((p) => (
                <Chip
                  key={p}
                  type="checkbox"
                  name="publish"
                  checked={publish.includes(p)}
                  onChange={() => toggle(publish, setPublish, p)}
                >
                  {p}
                </Chip>
              ))}
            </Group>
            <Group legend="Languages you need" hint="pick any">
              {ALL_LANGUAGES.map((l) => (
                <Chip
                  key={l.code}
                  type="checkbox"
                  name="languages"
                  checked={langs.includes(l.code)}
                  onChange={() => toggle(langs, setLangs, l.code)}
                >
                  <span lang={l.code}>{l.native}</span>
                  {l.code !== "en" ? (
                    <span className={cn("text-[0.78rem]", langs.includes(l.code) ? "text-white/60" : "text-faint")}>
                      {l.name}
                    </span>
                  ) : null}
                </Chip>
              ))}
            </Group>
          </>
        ) : null}

        {topic === "privacy" ? (
          <Group legend="What do you need?">
            {REQUESTS.map((r, i) => (
              <Chip
                key={r}
                type="radio"
                name="request"
                required={i === 0}
                checked={request === r}
                onChange={() => setRequest(r)}
              >
                {r}
              </Chip>
            ))}
          </Group>
        ) : null}

        <label className="block">
          <span className="text-sm font-medium text-ink">
            Message {topic === "access" ? <span className="font-normal text-faint">optional</span> : null}
          </span>
          <textarea
            required={topic !== "access"}
            rows={4}
            maxLength={LIMITS.message}
            value={message}
            placeholder={PLACEHOLDER[topic]}
            onChange={(e) => setMessage(e.target.value)}
            className={cn(input, "mt-2 resize-y py-3 leading-relaxed")}
          />
        </label>
      </div>

      {status.state === "failed" ? (
        <div role="alert" className="mt-6 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-[0.92rem]">
          <p className="flex items-start gap-2 font-medium text-ink">
            <TriangleAlert aria-hidden className="mt-0.5 size-4 flex-none text-rose-600" />
            {status.error}
          </p>
          {status.fallback ? (
            <>
              <p className="mt-1.5 pl-6 leading-relaxed text-muted">
                Your message is still here. Try again in a moment, or send it from your own email app.
              </p>
              <div className="mt-3 flex flex-wrap gap-2 pl-6">
                <a
                  href={fallback().href}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 font-medium text-ink ring-1 ring-ink/10 transition-colors hover:bg-ink/5"
                >
                  <Mail aria-hidden className="size-4" />
                  Open in email app
                </a>
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex h-10 items-center gap-2 rounded-full px-3 font-medium text-ink-soft transition-colors hover:text-ink"
                >
                  {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
                  {copied ? "Copied" : "Copy message"}
                </button>
              </div>
            </>
          ) : null}
        </div>
      ) : null}

      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="submit"
          disabled={pending}
          className="btn-charcoal group inline-flex h-12 items-center gap-2 rounded-full pr-1.5 pl-6 text-[0.95rem] font-medium disabled:cursor-wait disabled:opacity-80"
        >
          {pending ? "Sending" : "Send message"}
          <span className="ml-1 grid size-9 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-45">
            {pending ? (
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
            ) : (
              <ArrowUpRight aria-hidden strokeWidth={2.2} className="size-4" />
            )}
          </span>
        </button>
        <p className="text-sm text-faint">
          We handle your details as our{" "}
          <SiteLink href={legal.privacy} className="underline decoration-ink/20 underline-offset-2 hover:text-ink">
            Privacy Policy
          </SiteLink>{" "}
          says.
        </p>
      </div>
    </form>
  );
}
