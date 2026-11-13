import { AwsClient } from "aws4fetch";
import manifest from "./evaluation-assets-manifest.json" with { type: "json" };

const assets: Record<string, string> = manifest;
const directDownload = /\.(?:mp4|webm|mp3|wav|ogg|zip|blend|pdf)$/i;
const attachment = /\.(?:zip|blend|pdf)$/i;
const responseHeaders = ["content-type", "content-length", "content-range", "accept-ranges", "etag", "last-modified", "cache-control", "content-disposition"];

export async function serveEvaluationAsset(request: Request, path: string) {
  if (!Object.hasOwn(assets, path)) return new Response("Not found", { status: 404 });
  const accessKeyId = process.env.EVALUATION_BUCKET_ACCESS_KEY_ID;
  const secretAccessKey = process.env.EVALUATION_BUCKET_SECRET_ACCESS_KEY;
  const base = process.env.EVALUATION_BUCKET_URL;
  if (!base || !accessKeyId || !secretAccessKey) {
    return new Response("Asset storage unavailable", { status: 503 });
  }
  try {
    const url = new URL(base);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".storageapi.dev") || url.username || url.password || url.search || url.hash || url.pathname !== "/") {
      return new Response("Asset storage unavailable", { status: 503 });
    }
    url.pathname = "/" + assets[path].split("/").map(encodeURIComponent).join("/");
    const s3 = new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region: "auto" });
    if (request.method === "GET" && directDownload.test(path)) {
      url.searchParams.set("X-Amz-Expires", "86400");
      if (attachment.test(path) || request.headers.get("sec-fetch-dest") === "empty" || new URL(request.url).searchParams.get("download") === "1") {
        url.searchParams.set("response-content-disposition", `attachment; filename*=UTF-8''${encodeURIComponent(path.split("/").at(-1)!)}`);
      }
      const signed = await s3.sign(url, { aws: { signQuery: true } });
      return new Response(null, { status: 307, headers: { location: signed.url, "cache-control": "no-store" } });
    }
    // Keep executable documents on the original origin so their relative imports keep working.
    const headers = new Headers();
    for (const name of ["range", "if-range", "if-none-match", "if-modified-since"]) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    const signed = await s3.sign(url, { method: request.method, headers });
    const upstream = await fetch(signed, {
      cache: "no-store", redirect: "error",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(120_000)]),
    });
    const outgoing = new Headers({ "x-content-type-options": "nosniff" });
    for (const name of responseHeaders) {
      const value = upstream.headers.get(name);
      if (value) outgoing.set(name, value);
    }
    if (!upstream.ok && upstream.status !== 304) {
      await upstream.body?.cancel();
      const status = [404, 416].includes(upstream.status) ? upstream.status : 502;
      return new Response(request.method === "HEAD" ? null : "Asset unavailable", { status, headers: status === 416 ? { "content-range": outgoing.get("content-range") ?? "bytes */*" } : undefined });
    }
    return new Response(request.method === "HEAD" || upstream.status === 304 ? null : upstream.body, { status: upstream.status, headers: outgoing });
  } catch {
    return new Response(request.method === "HEAD" ? null : "Asset storage unavailable", { status: 502 });
  }
}
