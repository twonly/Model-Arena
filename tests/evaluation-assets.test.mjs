import assert from "node:assert/strict";
import test from "node:test";
import manifest from "../lib/evaluation-assets-manifest.json" with { type: "json" };
import { serveEvaluationAsset } from "../lib/evaluation-assets.ts";

test("published assets retain redirects, downloads, same-origin documents, and Range/HEAD semantics", async (t) => {
  const names = ["EVALUATION_BUCKET_URL", "EVALUATION_BUCKET_ACCESS_KEY_ID", "EVALUATION_BUCKET_SECRET_ACCESS_KEY"];
  const previous = names.map(name => process.env[name]);
  const originalFetch = globalThis.fetch;
  t.after(() => {
    names.forEach((name, i) => { if (previous[i] === undefined) delete process.env[name]; else process.env[name] = previous[i]; });
    globalThis.fetch = originalFetch;
  });
  process.env.EVALUATION_BUCKET_URL = "https://test.t3.storageapi.dev/";
  process.env.EVALUATION_BUCKET_ACCESS_KEY_ID = "test-key";
  process.env.EVALUATION_BUCKET_SECRET_ACCESS_KEY = "test-secret";
  const paths = Object.keys(manifest);
  const video = paths.find(path => path.endsWith(".mp4"));
  const zip = paths.find(path => path.endsWith(".zip"));
  const html = paths.find(path => path.endsWith(".svg"));
  assert.ok(video && zip && html);
  const request = (path, init) => new Request("https://www.tokrace.com" + path, init);
  for (const path of ["/private/secrets.json", "/__proto__", "/evaluations/../secrets.json"]) {
    assert.equal((await serveEvaluationAsset(request(path), path)).status, 404);
  }
  const redirected = await serveEvaluationAsset(request(video, { headers: { range: "bytes=1024-2047", "sec-fetch-dest": "video" } }), video);
  assert.equal(redirected.status, 307);
  assert.equal(redirected.headers.get("cache-control"), "no-store");
  const signed = new URL(redirected.headers.get("location"));
  assert.equal(decodeURIComponent(signed.pathname), "/" + manifest[video]);
  assert.equal(signed.searchParams.get("X-Amz-Expires"), "86400");
  assert.equal(signed.searchParams.get("X-Amz-SignedHeaders"), "host");
  assert.ok(signed.searchParams.get("X-Amz-Signature"));
  for (const path of [video, zip]) {
    const response = await serveEvaluationAsset(request(path, { headers: { "sec-fetch-dest": "empty" } }), path);
    assert.match(new URL(response.headers.get("location")).searchParams.get("response-content-disposition"), /^attachment;/);
  }
  globalThis.fetch = async (req) => {
    assert.equal(new URL(req.url).pathname, "/" + manifest[html]);
    assert.ok(req.headers.get("authorization").startsWith("AWS4-HMAC-SHA256 "));
    return new Response('<svg><image href="./image.png" /></svg>', { headers: { "content-type": "image/svg+xml" } });
  };
  const document = await serveEvaluationAsset(request(html), html);
  assert.equal(document.status, 200);
  assert.equal(document.headers.get("location"), null);
  assert.match(await document.text(), /\.\/image.png/);
  globalThis.fetch = async (req) => {
    assert.equal(req.method, "HEAD");
    assert.equal(req.headers.get("range"), "bytes=0-1023");
    return new Response(null, { status: 206, headers: { "content-length": "1024", "content-range": "bytes 0-1023/5000" } });
  };
  const head = await serveEvaluationAsset(request(video, { method: "HEAD", headers: { range: "bytes=0-1023" } }), video);
  assert.equal(head.status, 206);
  assert.equal(head.headers.get("content-range"), "bytes 0-1023/5000");
  assert.equal(await head.text(), "");
  globalThis.fetch = async () => new Response("upstream credential details", { status: 403 });
  const failure = await serveEvaluationAsset(request(html), html);
  assert.equal(failure.status, 502);
  assert.equal(await failure.text(), "Asset unavailable");
  process.env.EVALUATION_BUCKET_URL = "https://untrusted.example/";
  assert.equal((await serveEvaluationAsset(request(video), video)).status, 503);
});
