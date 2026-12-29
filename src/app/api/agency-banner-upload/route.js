import { handleUpload } from "@vercel/blob/client";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const configuredApiUrl = (process.env.BACKEND_API_URL || "https://nairobihub-backend.vercel.app").replace(/\/+$/, "");
const API_BASE_URL = /\/api\/v1$/i.test(configuredApiUrl)
  ? configuredApiUrl
  : `${configuredApiUrl}/api/v1`;

async function requireSignedInUser(request) {
  const cookie = request.headers.get("cookie");
  if (!cookie) throw new Error("Sign in before uploading an agency banner.");

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { cookie },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Your session has expired. Sign in again.");
  return response.json();
}

export async function POST(request) {
  try {
    const body = await request.json();
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        await requireSignedInUser(request);
        if (!pathname.startsWith("agency-banners/")) {
          throw new Error("Invalid agency banner upload path.");
        }
        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
          maximumSizeInBytes: 5 * 1024 * 1024,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ purpose: "agency-banner" }),
        };
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Banner upload failed." },
      { status: 400 },
    );
  }
}
