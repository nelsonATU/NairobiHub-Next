import { NextResponse } from "next/server";

const configuredApiUrl = (process.env.BACKEND_API_URL || "https://nairobihub-backend.vercel.app").replace(/\/+$/, "");
const configuredApiUrl = (process.env.BACKEND_API_URL || "https://nairobihub-backend.vercel.app").replace(/\\/+$/, "");
const API_BASE_URL = /\/api\/v1$/i.test(configuredApiUrl)
  ? configuredApiUrl
  : `${configuredApiUrl}/api/v1`;

async function proxy(request, context) {
  const params = await context.params;
  const segments = params?.path || [];
  // Requests arrive as /api/v1/...; the backend base already includes /api/v1.
  const normalizedSegments = segments[0]?.toLowerCase() === "v1" ? segments.slice(1) : segments;
  const target = `${API_BASE_URL}/${normalizedSegments.map(encodeURIComponent).join("/")}${new URL(request.url).search}`;
  const headers = new Headers();
  for (const key of ["accept", "content-type", "cookie", "authorization", "x-forwarded-for"]) {
    const value = request.headers.get(key);
    if (value) headers.set(key, value);
  }

  const method = request.method.toUpperCase();
  const body = method === "GET" || method === "HEAD" ? undefined : await request.arrayBuffer();
  try {
    const upstream = await fetch(target, {
      method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
    });
    const responseHeaders = new Headers();
    for (const key of ["content-type", "set-cookie", "cache-control"]) {
      const value = upstream.headers.get(key);
      if (value) responseHeaders.set(key, value);
    }
    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json({ message: "Authentication service is temporarily unavailable" }, { status: 502 });
  }
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const PUT = proxy;
export const DELETE = proxy;
