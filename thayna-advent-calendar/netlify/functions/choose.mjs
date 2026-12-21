import { store, parseDay, isUnlocked, getGift, publicGift, json, notify, recipient, brazilTimeString, now } from "../lib/shared.mjs";

// She picks one of the options on a "choose your gift" day. You get a notification with her choice.
export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const body = await req.json().catch(() => ({}));
  const d = parseDay(body.day);
  if (!d) return json({ error: "Invalid day" }, 400);
  if (!isUnlocked(d)) return json({ error: "Not open yet" }, 403);

  const s = store();
  const gift = await getGift(s, d);
  const choices = (gift && Array.isArray(gift.choices)) ? gift.choices : [];
  const i = Number(body.index);
  if (!Number.isInteger(i) || i < 0 || i >= choices.length) return json({ error: "Invalid choice" }, 400);

  const changed = gift.chosen && gift.chosen.index !== i;
  if (gift.chosen && gift.chosen.index === i) return json({ ok: true, gift: publicGift(d, gift) });

  const t = now().getTime();
  gift.chosen = { index: i, label: choices[i], at: t };
  await s.setJSON(`gift-${d}`, gift);
  await notify(
    changed ? `${recipient()} changed her choice on door ${d}!` : `${recipient()} made her choice on door ${d}!`,
    `She chose: ${choices[i]}\n(${brazilTimeString(t)}, Brazil time)`,
    ["star_struck", "gift"]
  );
  return json({ ok: true, gift: publicGift(d, gift) });
};

export const config = { path: "/api/choose" };
