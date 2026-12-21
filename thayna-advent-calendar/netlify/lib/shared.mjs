import { getStore } from "@netlify/blobs";

export const TZ = "America/Sao_Paulo";
export const DAYS = Array.from({ length: 24 }, (_, i) => i + 1);

export const store = () => getStore({ name: "advent-calendar", consistency: "strong" });

// DEBUG_NOW lets you simulate a date while testing (e.g. "2026-12-05T12:00:00-03:00").
// Leave it unset in production.
export const now = () => (process.env.DEBUG_NOW ? new Date(process.env.DEBUG_NOW) : new Date());

/** Today's date in Brazil as "YYYY-MM-DD". */
export function brazilToday() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now());
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export const year = () => Number(process.env.ADVENT_YEAR) || Number(brazilToday().slice(0, 4));
const dayDate = (d) => `${year()}-12-${String(d).padStart(2, "0")}`;

/** A door unlocks at 00:00 Brazil time on its day (checked on the server, so no peeking). */
export const isUnlocked = (d) => brazilToday() >= dayDate(d);

/** Unlock instant (Brazil has no daylight saving time, so midnight = 03:00 UTC). Used for countdowns. */
export const unlockAt = (d) => Date.UTC(year(), 11, d, 3, 0, 0);

export const recipient = () => process.env.RECIPIENT_NAME || "Thayna";

export function parseDay(v) {
  const d = Number(v);
  return Number.isInteger(d) && d >= 1 && d <= 24 ? d : null;
}

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export function isAdmin(req) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  const given = req.headers.get("x-admin-password") || "";
  if (given.length !== pw.length) return false;
  let diff = 0;
  for (let i = 0; i < pw.length; i++) diff |= pw.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

export async function getGift(s, d) {
  return (await s.get(`gift-${d}`, { type: "json" })) || null;
}

export async function getOpens(s) {
  return (await s.get("opens", { type: "json" })) || {};
}

export const MEDIA = { image: "img", qr: "qr", file: "file" };

export function publicGift(d, gift) {
  if (!gift) return null;
  const v = (k) => gift[`${k}Version`] || 1;
  return {
    day: d,
    title: gift.title || "",
    message: gift.message || "",
    link: gift.link || "",
    linkLabel: gift.linkLabel || "",
    value: gift.value || "",
    code: gift.code || "",
    pin: gift.pin || "",
    qrText: gift.qrText || "",
    image: gift.hasImage ? `/api/image?day=${d}&v=${v("image")}` : null,
    qr: gift.hasQr ? `/api/image?day=${d}&kind=qr&v=${v("qr")}` : null,
    file: gift.hasFile ? { url: `/api/image?day=${d}&kind=file&v=${v("file")}`, name: gift.fileName || "gift" } : null,
    choices: Array.isArray(gift.choices) ? gift.choices : [],
    chosen: gift.chosen ? { index: gift.chosen.index, label: gift.chosen.label, at: gift.chosen.at } : null,
  };
}

export const hasContent = (g) =>
  !!(g && (g.title || g.message || g.link || g.code || g.qrText || g.hasImage || g.hasQr || g.hasFile));

/** Push notification via ntfy (free). Optional email copy via NOTIFY_EMAIL. */
export async function notify(title, message, tags = ["gift", "christmas_tree"]) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return { sent: false, reason: "NTFY_TOPIC is not set" };
  const server = (process.env.NTFY_SERVER || "https://ntfy.sh").replace(/\/$/, "");
  const body = { topic, title, message, tags, priority: 4 };
  if (process.env.URL) body.click = `${process.env.URL}/admin.html`;
  if (process.env.NOTIFY_EMAIL) body.email = process.env.NOTIFY_EMAIL;
  try {
    const r = await fetch(server, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    return { sent: r.ok, status: r.status };
  } catch (e) {
    return { sent: false, reason: String(e) };
  }
}

export function brazilTimeString(ts) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  }).format(new Date(ts));
}
