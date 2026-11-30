import { store, parseDay, isUnlocked, isAdmin, MEDIA } from "../lib/shared.mjs";

// Serves a day's photo, QR image or downloadable file — only once that day is unlocked.
export default async (req) => {
  const url = new URL(req.url);
  const d = parseDay(url.searchParams.get("day"));
  const kind = url.searchParams.get("kind") || "image";
  if (!d || !MEDIA[kind]) return new Response("Invalid request", { status: 400 });
  if (!isUnlocked(d) && !isAdmin(req)) return new Response("Not yet!", { status: 403 });

  const blob = await store().getWithMetadata(`${MEDIA[kind]}-${d}`, { type: "arrayBuffer" });
  if (!blob) return new Response("Not found", { status: 404 });

  const headers = {
    "content-type": blob.metadata?.type || "application/octet-stream",
    "cache-control": "private, max-age=86400",
  };
  if (kind === "file") {
    const name = blob.metadata?.name || "gift";
    const ascii = name.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
    headers["content-disposition"] = `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`;
  }
  return new Response(blob.data, { headers });
};

export const config = { path: "/api/image" };
