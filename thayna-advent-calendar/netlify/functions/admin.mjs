import {
  DAYS, store, parseDay, isUnlocked, unlockAt, getGift, getOpens, json, isAdmin,
  notify, recipient, year, now,
} from "../lib/shared.mjs";

const MAX_IMAGE = 5.5 * 1024 * 1024;
const clip = (v, n) => String(v ?? "").slice(0, n);

export default async (req) => {
  if (!process.env.ADMIN_PASSWORD) {
    return json({ error: "ADMIN_PASSWORD is not set in Netlify environment variables." }, 500);
  }
  if (!isAdmin(req)) return json({ error: "Wrong password" }, 401);

  const s = store();
  const url = new URL(req.url);

  // Upload image: PUT /api/admin?day=N with the raw image as the body
  if (req.method === "PUT") {
    const d = parseDay(url.searchParams.get("day"));
    if (!d) return json({ error: "Invalid day" }, 400);
    const type = req.headers.get("content-type") || "image/jpeg";
    if (!type.startsWith("image/")) return json({ error: "Only images are allowed" }, 400);
    const data = await req.arrayBuffer();
    if (data.byteLength > MAX_IMAGE) return json({ error: "Image too large (max ~5 MB)" }, 413);
    await s.set(`img-${d}`, data, { metadata: { type } });
    const gift = (await getGift(s, d)) || {};
    gift.hasImage = true;
    gift.imageVersion = Date.now();
    await s.setJSON(`gift-${d}`, gift);
    return json({ ok: true, gift });
  }

  if (req.method === "GET") {
    const opens = await getOpens(s);
    const gifts = await Promise.all(DAYS.map((d) => getGift(s, d)));
    return json({
      name: recipient(),
      year: year(),
      now: now().getTime(),
      notify: { configured: !!process.env.NTFY_TOPIC, email: !!process.env.NOTIFY_EMAIL },
      days: DAYS.map((d, i) => ({
        day: d, unlocked: isUnlocked(d), unlockAt: unlockAt(d), openedAt: opens[d] || null, gift: gifts[i],
      })),
    });
  }

  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const body = await req.json().catch(() => ({}));
  const d = parseDay(body.day);

  switch (body.action) {
    case "check":
      return json({ ok: true });

    case "save": {
      if (!d) return json({ error: "Invalid day" }, 400);
      const g = body.gift || {};
      const link = clip(g.link, 1000).trim();
      if (link && !/^https?:\/\//i.test(link)) return json({ error: "Link must start with http:// or https://" }, 400);
      const prev = (await getGift(s, d)) || {};
      const gift = {
        ...prev,
        title: clip(g.title, 140).trim(),
        message: clip(g.message, 5000),
        link,
        linkLabel: clip(g.linkLabel, 60).trim(),
        updatedAt: Date.now(),
      };
      await s.setJSON(`gift-${d}`, gift);
      return json({ ok: true, gift });
    }

    case "removeImage": {
      if (!d) return json({ error: "Invalid day" }, 400);
      await s.delete(`img-${d}`);
      const gift = (await getGift(s, d)) || {};
      gift.hasImage = false;
      await s.setJSON(`gift-${d}`, gift);
      return json({ ok: true, gift });
    }

    case "resetOpen": {
      if (!d) return json({ error: "Invalid day" }, 400);
      const opens = await getOpens(s);
      delete opens[d];
      await s.setJSON("opens", opens);
      return json({ ok: true });
    }

    case "testNotify": {
      const r = await notify("Advent calendar test", `Notifications are working! You'll hear here when ${recipient()} opens a door.`, ["bell"]);
      return json(r, r.sent ? 200 : 500);
    }

    default:
      return json({ error: "Unknown action" }, 400);
  }
};

export const config = { path: "/api/admin" };
