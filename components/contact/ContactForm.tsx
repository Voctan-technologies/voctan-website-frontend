"use client";

import { Check, Copy, LoaderCircle, Mail, TriangleAlert } from "lucide-react";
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
import { SiteLink } from "@/components/site/Nav";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { isEmail, LIMITS, PUBLISH, REQUESTS, TOPICS, type ContactInput, type Topic } from "@/lib/contact";
import { COUNTRIES, countryByIso, DEFAULT_COUNTRY, isPhone, phoneDigits } from "@/lib/dialCodes";
import { ALL_LANGUAGES } from "@/lib/languages";
import { legal, site } from "@/lib/site";

/**
 * A country's flag, from public/flags.svg (made by scripts/makeFlags.mjs). The thin inner edge keeps white flags,
 * such as Japan's, from melting into the white list.
 */
function Flag({ iso }: { iso: string }) {
  return (
    <span
      aria-hidden
      className="relative inline-flex aspect-[3/2] h-3.5 flex-none overflow-hidden rounded-[3px] after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgb(31_30_38/0.12)] after:content-['']"
    >
      <svg className="size-full">
        <use href={`/flags.svg#${iso}`} />
      </svg>
    </span>
  );
}

const CODES = COUNTRIES.map((c) => ({ value: c.iso, label: c.name, hint: `+${c.dial}`, icon: <Flag iso={c.iso} /> }));

const PLACEHOLDER: Record<Topic, string> = {
  access: "A line about your channel, course or stream, and who watches it.",
  privacy: "Tell us what you need. We may ask you to confirm it is you.",
  other: "What would you like to ask?",
};

const input =
  "w-full rounded-2xl border border-ink/10 bg-white px-4 text-base text-ink transition-[border-color,box-shadow] placeholder:text-faint focus:border-violet-400 focus:ring-4 focus:ring-violet-200/60 focus:outline-none";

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
          "inline-block rounded-full border px-3 py-2 text-sm transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-offset-2",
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

function Group({
  legend,
  hint,
  className,
  children,
}: {
  legend: string;
  hint?: string;
  /** How the choices lie; chips in a wrapping row unless given. */
  className?: string;
  children: ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink">
        {legend}
        {hint ? (
          <>
            {" "}
            <span className="ml-1 font-normal text-faint">{hint}</span>
          </>
        ) : null}
      </legend>
      <div className={cn("mt-2.5", className ?? "flex flex-wrap gap-1.5")}>{children}</div>
    </fieldset>
  );
}

/** One language in the list: a round tick box, its own script and its English name. */
function LanguageRow({
  code,
  name,
  native,
  checked,
  onChange,
}: {
  code: string;
  name: string;
  native: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="group -mx-2 flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-white/70">
      <input type="checkbox" name="languages" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={cn(
          "grid size-5 flex-none place-items-center rounded-full border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-offset-2",
          checked ? "border-transparent bg-charcoal text-white" : "border-ink/20 bg-white group-hover:border-ink/40",
        )}
      >
        {checked ? <Check strokeWidth={3} className="size-3" /> : null}
      </span>
      <span className="text-sm text-ink">
        <span lang={code} className="text-[0.95rem] font-medium">
          {native}
        </span>
        {native !== name ? (
          <>
            {" "}
            <span className="ml-0.5 text-faint">{name}</span>
          </>
        ) : null}
      </span>
    </label>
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
 * Phone number with its country code. The button is short (the flag and "+91");
 * its list shows each flag with the full country name and can be searched.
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
        <div className="flex-none border-r border-ink/10">
          <Select
            label="Country code"
            value={c.iso}
            onChange={onCountry}
            options={CODES}
            search="Search a country"
            className="h-full rounded-l-2xl pr-3 pl-4 text-base outline-none"
            listClassName="w-[min(20rem,calc(100vw-5.5rem))]"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <Flag iso={c.iso} />
              <span className="sr-only">{c.name}</span>
              +{c.dial}
            </span>
          </Select>
          {/* never seen: the browser can fill in the visitor's own code here */}
          <select
            aria-hidden
            tabIndex={-1}
            value={c.iso}
            onChange={(e) => onCountry(e.target.value)}
            autoComplete="tel-country-code"
            className="sr-only"
          >
            {COUNTRIES.map((x) => (
              <option key={x.iso} value={x.iso}>
                {x.name} (+{x.dial})
              </option>
            ))}
          </select>
        </div>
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
          className="framed-field min-w-0 flex-1 rounded-r-2xl bg-transparent px-4 text-base text-ink placeholder:text-faint focus:outline-none"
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
 * own email app.
 */
export function ContactForm() {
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

  // the light card, in plain white: no gradient on this form
  const card = "card relative rounded-[28px] bg-white bg-none p-5 sm:p-8";

  if (status.state === "sent") {
    return (
      <div className={card} role="status">
        <span className="charcoal grid size-12 place-items-center rounded-2xl">
          <Check aria-hidden strokeWidth={2.4} className="size-5" />
        </span>
        <p className="h-display mt-6 text-h4 text-ink">Message sent.</p>
        <p className="mt-3 max-w-md leading-relaxed text-pretty text-muted">
          Thank you{status.name ? `, ${status.name}` : ""}. It is with the Voctan team now, and we will reply to{" "}
          <span className="font-medium text-ink">{status.email}</span>.
        </p>
        <Button variant="ghost-dark" onClick={() => setStatus({ state: "idle" })} className="mt-7">
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form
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

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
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
            <Group legend="Languages you need" hint="pick any" className="grid gap-x-6 gap-y-0.5 sm:grid-cols-2">
              {ALL_LANGUAGES.map((l) => (
                <LanguageRow
                  key={l.code}
                  code={l.code}
                  name={l.name}
                  native={l.native}
                  checked={langs.includes(l.code)}
                  onChange={() => toggle(langs, setLangs, l.code)}
                />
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
            rows={3}
            maxLength={LIMITS.message}
            value={message}
            placeholder={PLACEHOLDER[topic]}
            onChange={(e) => setMessage(e.target.value)}
            className={cn(input, "mt-2 resize-y py-3 leading-relaxed")}
          />
        </label>
      </div>

      {status.state === "failed" ? (
        <div role="alert" className="mt-6 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-sm">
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
                <ButtonLink
                  href={fallback().href}
                  variant="ghost-dark"
                  size="sm"
                  lead={<Mail aria-hidden className="size-4" />}
                >
                  Open in email app
                </ButtonLink>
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
        <Button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          arrow
          icon={pending ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : undefined}
        >
          {pending ? "Sending" : "Send message"}
        </Button>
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
