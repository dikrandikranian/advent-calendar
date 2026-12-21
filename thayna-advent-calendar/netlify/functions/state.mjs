import { DAYS, store, isUnlocked, unlockAt, getOpens, getGift, json, year, recipient, now } from "../lib/shared.mjs";

export default async () => {
  const s = store();
  const opens = await getOpens(s);
  // For doors she has already opened, include a little preview (title and picture) to show inside the door
  const gifts = await Promise.all(DAYS.map((d) => (opens[d] && isUnlocked(d) ? getGift(s, d) : null)));
  return json({
    now: now().getTime(),
    year: year(),
    name: recipient(),
    days: DAYS.map((d, i) => {
      const g = gifts[i];
      const day = { day: d, unlocked: isUnlocked(d), opened: !!opens[d], unlockAt: unlockAt(d) };
      if (g) {
        day.title = g.title || "";
        day.image = g.hasImage ? `/api/image?day=${d}&v=${g.imageVersion || 1}` : null;
      }
      return day;
    }),
  });
};

export const config = { path: "/api/state" };
