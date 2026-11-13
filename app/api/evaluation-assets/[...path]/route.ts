import { serveEvaluationAsset } from "@/lib/evaluation-assets";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return serveEvaluationAsset(request, "/" + path.join("/"));
}

export const HEAD = GET;
