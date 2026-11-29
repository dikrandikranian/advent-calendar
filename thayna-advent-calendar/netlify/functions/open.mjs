import {
  store, parseDay, isUnlocked, unlockAt, getGift, getOpens, publicGift, hasContent,
  json, notify, recipient, brazilTimeString, now,
} from "../lib/shared.mjs";

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const body = await req.json().catch(() => ({}));
  const d = parseDay(body.day);
  if (!d) return json({ error: "Invalid day" }, 400);
  if (!isUnlocked(d)) return json({ locked: true, unlockAt: unlockAt(d) }, 403);

  const s = store();
  const gift = await getGift(s, d);
  if (!hasContent(gift)) return json({ empty: true });

  const opens = await getOpens(s);
  const first = !opens[d];
  if (first) {
    const t = now().getTime();
    opens[d] = t;
    await s.setJSON("opens", opens);
    await notify(
      `${recipient()} opened door ${d}!`,
      `"${gift.title || `Day ${d}`}" was opened on ${brazilTimeString(t)} (Brazil time).`
    );
  }
  return json({ gift: publicGift(d, gift), first });
};

export const config = { path: "/api/open" };
