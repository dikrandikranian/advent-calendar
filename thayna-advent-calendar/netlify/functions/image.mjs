import { store, parseDay, isUnlocked, isAdmin } from "../lib/shared.mjs";

export default async (req) => {
  const url = new URL(req.url);
  const d = parseDay(url.searchParams.get("day"));
  if (!d) return new Response("Invalid day", { status: 400 });
  if (!isUnlocked(d) && !isAdmin(req)) return new Response("Not yet!", { status: 403 });

  const blob = await store().getWithMetadata(`img-${d}`, { type: "arrayBuffer" });
  if (!blob) return new Response("Not found", { status: 404 });
  return new Response(blob.data, {
    headers: {
      "content-type": blob.metadata?.type || "image/jpeg",
      "cache-control": "private, max-age=86400",
    },
  });
};

export const config = { path: "/api/image" };
