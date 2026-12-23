import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

// Reads an image that lives on another site. Server only; no "@/" imports,
// because db/scripts/backfill-blog-images.mjs runs it outside Next.
const TIMEOUT_MS = 8000;
const MAX_BYTES = 12 * 1024 * 1024;
const MAX_REDIRECTS = 3;

// The link itself is wrong (nothing there, or not an image), as opposed to a
// site that is slow, down or refusing us.
export class NotAnImageError extends Error {}

// Addresses that aren't on the public internet. The server must never be
// steered to one by a link, or by a redirect.
const privateRanges = new BlockList();
for (const [net, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["224.0.0.0", 3],
]) {
  privateRanges.addSubnet(net, prefix, "ipv4");
}
// Of IPv6, only global unicast is public.
const publicIPv6 = new BlockList();
publicIPv6.addSubnet("2000::", 3, "ipv6");

const isPublic = ({ address, family }) =>
  family === 4
    ? !privateRanges.check(address, "ipv4")
    : publicIPv6.check(address, "ipv6");

const assertPublic = async (url) => {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (url.protocol !== "https:" || url.port || isIP(host)) {
    throw new NotAnImageError("Not a public https link");
  }
  const addresses = await lookup(host, { all: true }).catch((error) => {
    if (error.code === "ENOTFOUND") throw new NotAnImageError("No such site");
    throw error;
  });
  if (!addresses.every(isPublic)) {
    throw new NotAnImageError("Not a public address");
  }
};

const readCapped = async (response) => {
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new NotAnImageError("The image is too large");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
};

/** Resolves to the bytes behind `link`; whoever decodes them learns whether they are an image. */
export const readRemoteImage = async (link) => {
  if (!URL.canParse(link)) throw new NotAnImageError("Not a link");
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let url = new URL(link);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublic(url);
    const response = await fetch(url, {
      signal,
      redirect: "manual",
      headers: { Accept: "image/avif,image/webp,image/*" },
    });

    const next = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && next) {
      await response.body?.cancel();
      url = new URL(next, url);
      continue;
    }
    if (response.status === 404 || response.status === 410) {
      throw new NotAnImageError("Nothing at that link");
    }
    if (!response.ok) throw new Error(`The site answered ${response.status}`);
    if (response.headers.get("content-type")?.startsWith("text/")) {
      await response.body?.cancel();
      throw new NotAnImageError("A web page, not an image");
    }
    return readCapped(response);
  }
  throw new Error("Too many redirects");
};
