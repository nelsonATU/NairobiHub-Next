import { handleUpload } from "@vercel/blob/client";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const configuredApiUrl = (process.env.BACKEND_API_URL || "https://nairobihub-backend.vercel.app").replace(/\/+$/, "");
const API_BASE_URL = /\/api\/v1$/i.test(configuredApiUrl) ? configuredApiUrl : `${configuredApiUrl}/api/v1`;

export async function POST(request) {
  try {
    const body = await request.json();
    const cookie = request.headers.get("cookie");
    if (!cookie) return NextResponse.json({ error: "Sign in as a super administrator to upload trending videos." }, { status: 401 });

    const session = await fetch(`${API_BASE_URL}/auth/me`, { headers: { cookie }, cache: "no-store" });
    if (!session.ok) return NextResponse.json({ error: "Your admin session has expired." }, { status: 401 });
    const { user } = await session.json();
    if (user?.role !== "SUPER_ADMIN") return NextResponse.json({ error: "Only super administrators can upload trending media." }, { status: 403 });

    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const metadata = JSON.parse(clientPayload || "{}");
        if (!["video", "thumbnail"].includes(metadata.kind)) throw new Error("Unsupported upload type.");
        if (!pathname.startsWith(`trending/${user.id}/${metadata.kind}/`)) throw new Error("Invalid upload destination.");
        return {
          allowedContentTypes: metadata.kind === "video"
            ? ["video/mp4", "video/webm", "video/quicktime"]
            : ["image/jpeg", "image/png", "image/webp"],
          maximumSizeInBytes: metadata.kind === "video" ? 200 * 1024 * 1024 : 5 * 1024 * 1024,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ userId: user.id, kind: metadata.kind }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const metadata = JSON.parse(tokenPayload || "{}");
        if (metadata.userId !== user.id || !blob.url.startsWith("https://")) throw new Error("Uploaded media could not be verified.");
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Trending media upload failed." }, { status: 400 });
  }
}
