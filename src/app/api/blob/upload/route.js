import { handleUpload } from "@vercel/blob/client";
import { NextResponse } from "next/server";

const API_BASE_URL = (
  process.env.BACKEND_API_URL || "https://nairobihub-backend.vercel.app/api/v1"
).replace(/\/$/, "");

export async function POST(request) {
  try {
    const body = await request.json();
    const cookie = request.headers.get("cookie");
    if (!cookie) return NextResponse.json({ error: "Sign in is required to upload media." }, { status: 401 });

    const sessionResponse = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { cookie },
      cache: "no-store",
    });
    if (!sessionResponse.ok) return NextResponse.json({ error: "Your session has expired. Sign in again." }, { status: 401 });
    const { user } = await sessionResponse.json();
    if (!user?.id || !["USER", "AGENCY_ADMIN"].includes(user.role)) {
      return NextResponse.json({ error: "Sign in with a member or agency administrator account to upload profile media." }, { status: 403 });
    }

    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const metadata = JSON.parse(clientPayload || "{}");
        const kind = metadata.kind;
        if (!["image", "video"].includes(kind)) throw new Error("Unsupported media category.");
        if (!pathname.startsWith(`model-profiles/${user.id}/${kind}/`)) {
          throw new Error("Invalid upload destination.");
        }
        return {
          allowedContentTypes: kind === "image"
            ? ["image/webp"]
            : ["video/webm"],
          maximumSizeInBytes: kind === "image" ? 2 * 1024 * 1024 : 200 * 1024 * 1024,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ userId: user.id, kind }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const metadata = JSON.parse(tokenPayload || "{}");
        if (metadata.userId !== user.id || !blob.url.startsWith("https://")) {
          throw new Error("Uploaded media could not be verified.");
        }
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Media upload failed." },
      { status: 400 },
    );
  }
}
