import { DAYS, store, isUnlocked, unlockAt, getOpens, json, year, recipient, now } from "../lib/shared.mjs";

export default async () => {
  const opens = await getOpens(store());
  return json({
    now: now().getTime(),
    year: year(),
    name: recipient(),
    days: DAYS.map((d) => ({ day: d, unlocked: isUnlocked(d), opened: !!opens[d], unlockAt: unlockAt(d) })),
  });
};

export const config = { path: "/api/state" };
