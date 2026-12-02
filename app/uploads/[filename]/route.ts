import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@netlify/blobs";

const CONTENT_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;

  if (!/^[a-zA-Z0-9._-]+$/.test(filename) || filename.startsWith(".")) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  if (process.env.NETLIFY === "true") {
    try {
      const store = getStore("madar-product-images", { region: "eu-central-1" });
      const entry = await store.getWithMetadata(filename, {
        type: "arrayBuffer",
        consistency: "strong",
      });
      if (!entry || !entry.data) {
        return NextResponse.json({ error: "Image not found" }, { status: 404 });
      }

      const extension = path.extname(filename).toLowerCase();
      const contentType =
        typeof entry.metadata?.contentType === "string"
          ? entry.metadata.contentType
          : CONTENT_TYPES[extension];
      if (!contentType) {
        return NextResponse.json({ error: "Unsupported file type" }, { status: 415 });
      }

      return new NextResponse(new Uint8Array(entry.data), {
        headers: {
          "Content-Type": contentType,
          "Content-Length": String(entry.data.byteLength),
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "default-src 'none'; sandbox",
        },
      });
    } catch (error) {
      console.error("Failed to read uploaded image from Netlify Blobs:", error);
      return NextResponse.json({ error: "Unable to read image" }, { status: 500 });
    }
  }

  const uploadsDir =
    process.env.UPLOADS_DIR || path.join(process.cwd(), "public", "uploads");
  const filePath = path.join(/*turbopackIgnore: true*/ uploadsDir, filename);

  try {
    const file = await fs.readFile(/*turbopackIgnore: true*/ filePath);
    const extension = path.extname(filename).toLowerCase();
    const contentType = CONTENT_TYPES[extension];

    if (!contentType) {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 415 });
    }

    return new NextResponse(new Uint8Array(file), {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(file.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }
    console.error("Failed to read uploaded image:", error);
    return NextResponse.json({ error: "Unable to read image" }, { status: 500 });
  }
}

