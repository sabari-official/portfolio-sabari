import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { requireCmsAuth } from "@/lib/auth/guard";
import { getDb } from "@/lib/db";
import { computeMediaUsage, listMediaAssets } from "@/lib/db/queries";
import { sanitizeSvg } from "@/lib/tech-logos/fetcher";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads", "media");
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

function detectRasterFormat(buf: Buffer): "png" | "jpeg" | "webp" | null {
  if (buf.length < 12) return null;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  // WebP ("RIFF....WEBP")
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

export async function GET(req: NextRequest) {
  const auth = requireCmsAuth(req);
  if (auth.error) return auth.error;
  return NextResponse.json({ assets: listMediaAssets() });
}

export async function POST(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const formData = await req.formData();
  const file = formData.get("file");
  const altText = String(formData.get("altText") || "").trim() || "Portfolio media asset";
  const categoryRaw = String(formData.get("category") || "general");
  const category = (
    ["portrait", "project", "tech-logo", "resume", "general"].includes(categoryRaw)
      ? categoryRaw
      : "general"
  ) as "portrait" | "project" | "tech-logo" | "resume" | "general";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File must be between 1 byte and 10 MB" },
      { status: 400 }
    );
  }

  fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
  const buf = Buffer.from(await file.arrayBuffer());
  const raster = detectRasterFormat(buf);
  const id = `media-${crypto.randomUUID()}`;

  let finalFilename = "";
  let mimeType = "";
  let byteSize = 0;
  let width = 0;
  let height = 0;

  if (raster) {
    const outName = `${id}.webp`;
    const outPath = path.join(UPLOAD_ROOT, outName);
    const meta = await sharp(buf).metadata();
    await sharp(buf)
      .resize(2000, 2000, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 88, alphaQuality: 92 })
      .toFile(outPath);
    const stat = fs.statSync(outPath);
    finalFilename = outName;
    mimeType = "image/webp";
    byteSize = stat.size;
    width = meta.width || 0;
    height = meta.height || 0;
  } else if (
    file.type === "image/svg+xml" ||
    file.name.toLowerCase().endsWith(".svg")
  ) {
    const cleaned = sanitizeSvg(buf.toString("utf-8"));
    if (!cleaned) {
      return NextResponse.json({ error: "Invalid or unsafe SVG file" }, { status: 400 });
    }
    const outName = `${id}.svg`;
    const outPath = path.join(UPLOAD_ROOT, outName);
    fs.writeFileSync(outPath, cleaned, "utf-8");
    finalFilename = outName;
    mimeType = "image/svg+xml";
    byteSize = Buffer.byteLength(cleaned, "utf-8");
  } else if (
    (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) &&
    buf.subarray(0, 5).toString("ascii") === "%PDF-"
  ) {
    const outName = `${id}.pdf`;
    const outPath = path.join(UPLOAD_ROOT, outName);
    fs.writeFileSync(outPath, buf);
    finalFilename = outName;
    mimeType = "application/pdf";
    byteSize = buf.length;
  } else {
    return NextResponse.json(
      { error: "Unsupported file format. Only PNG, JPEG, WebP, sanitized SVG, or PDF allowed." },
      { status: 400 }
    );
  }

  const storagePath = `/uploads/media/${finalFilename}`;
  const db = getDb();
  const createdAt = new Date().toISOString();
  db.prepare(`
    INSERT INTO media_assets (id, filename, storage_path, mime_type, byte_size, width, height, alt_text, category, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, file.name.slice(0, 120), storagePath, mimeType, byteSize, width, height, altText, category, createdAt);

  return NextResponse.json(
    {
      asset: {
        id,
        filename: file.name.slice(0, 120),
        storagePath,
        mimeType,
        byteSize,
        width,
        height,
        altText,
        category,
        createdAt,
        usageCount: 0,
        usedBy: [],
      },
    },
    { status: 201 }
  );
}

export async function PATCH(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const body = (await req.json()) as { id?: string; altText?: string; category?: string };
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const db = getDb();
  db.prepare("UPDATE media_assets SET alt_text = COALESCE(?, alt_text), category = COALESCE(?, category) WHERE id = ?").run(
    body.altText?.trim() || null,
    body.category || null,
    body.id
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const auth = requireCmsAuth(req, true);
  if (auth.error) return auth.error;

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const db = getDb();
  const asset = db
    .prepare("SELECT id, storage_path FROM media_assets WHERE id = ?")
    .get(id) as { id: string; storage_path: string } | undefined;

  if (!asset) {
    return NextResponse.json({ error: "Asset not found" }, { status: 404 });
  }

  const usedBy = computeMediaUsage(asset.storage_path);
  if (usedBy.length > 0) {
    return NextResponse.json(
      {
        error: "Cannot delete asset while it is actively referenced.",
        usedBy,
      },
      { status: 409 }
    );
  }

  db.prepare("DELETE FROM media_assets WHERE id = ?").run(id);
  if (asset.storage_path.startsWith("/uploads/")) {
    const full = path.join(process.cwd(), "public", asset.storage_path.replace(/^\//, ""));
    if (fs.existsSync(full)) {
      fs.unlinkSync(full);
    }
  }

  return NextResponse.json({ ok: true });
}
