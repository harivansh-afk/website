const api = "https://pds.hari.cafe/xrpc/com.atproto.";
const did = "did:plc:lfefeefrebec67jtbyf7hyrd";

async function avatar() {
  const profile = await fetch(`${api}repo.getRecord?repo=${did}&collection=app.bsky.actor.profile&rkey=self`, {
    cf: { cacheEverything: true, cacheTtl: 300 },
  });
  if (!profile.ok) return new Response(null, { status: 502 });
  const cid = (await profile.json()).value.avatar?.ref.$link;
  if (!cid) return new Response(null, { status: 404 });
  const blob = await fetch(`${api}sync.getBlob?did=${did}&cid=${encodeURIComponent(cid)}`);
  if (!blob.ok) return new Response(null, { status: 502 });
  return new Response(blob.body, {
    headers: {
      "Content-Type": blob.headers.get("Content-Type"),
      "Cache-Control": "public, max-age=300, stale-if-error=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export default {
  fetch(request) {
    return new URL(request.url).pathname === "/avatar.png" ? avatar() : fetch(request);
  },
};
