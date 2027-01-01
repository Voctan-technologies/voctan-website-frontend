/** 125.4 → "2:05" */
export const fmtTime = (s: number) => {
  const t = Math.max(0, Math.round(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

/** "2026-12-30T…" → "30 December 2026" */
export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

/** How long an account's files stay, from its own limit: 72 → "3 days". */
export const fmtDays = (hours: number) => {
  const days = Math.round(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"}`;
};

/** Bytes as "12.4 MB" (or KB for small files). */
export const fmtBytes = (b: number) =>
  b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;

/** "Today, 9:17 pm", "Yesterday, 3:06 pm", or "8 Dec, 1:06 am" further back. */
export function when(iso: string) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86_400_000);
  const date =
    days === 0 ? "Today" : days === 1 ? "Yesterday" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  return `${date}, ${time}`;
}
