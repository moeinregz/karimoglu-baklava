import { randomUUID } from "crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { db } from "@/lib/db/client";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // ۵ مگابایت

type ImageKind = { ext: "jpg" | "png" | "webp" | "gif"; mime: string };

/** نوع واقعی فایل از روی بایت‌های ابتدایی (نه از روی نام/Content-Type که جعل‌شدنی‌اند) */
export function detectImageKind(buf: Buffer): ImageKind | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { ext: "png", mime: "image/png" };
  if (buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP")
    return { ext: "webp", mime: "image/webp" };
  if (buf.length >= 6 && ["GIF87a", "GIF89a"].includes(buf.subarray(0, 6).toString("ascii"))) return { ext: "gif", mime: "image/gif" };
  return null;
}

function imageDirectory(): string | undefined {
  const directory = process.env.KARIMOGLU_UPLOAD_DIR?.trim();
  if (directory && !isAbsolute(directory)) {
    throw new Error("KARIMOGLU_UPLOAD_DIR must be an absolute disk path.");
  }
  return directory;
}

async function writeDiskImage(directory: string, filename: string, data: Buffer): Promise<void> {
  const temporary = join(directory, `.${randomUUID()}.tmp`);
  try {
    await writeFile(temporary, data, { flag: "wx" });
    await rename(temporary, join(directory, filename));
  } finally {
    await rm(temporary, { force: true }).catch(() => undefined);
  }
}

export async function saveUploadedImage(buf: Buffer): Promise<{ url: string } | { error: string }> {
  if (buf.length === 0) return { error: "فایل خالی است." };
  if (buf.length > MAX_UPLOAD_BYTES) return { error: "حجم عکس نباید بیشتر از ۵ مگابایت باشد." };
  const kind = detectImageKind(buf);
  if (!kind) return { error: "فقط عکس با فرمت JPG، PNG، WebP یا GIF مجاز است." };

  const id = randomUUID();
  const filename = `${id}.${kind.ext}`;
  const directory = imageDirectory();
  if (directory) {
    await writeDiskImage(directory, filename, buf);
  } else {
    await db
      .prepare("INSERT INTO uploaded_images (id, mime, size, data, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(id, kind.mime, buf.length, buf, new Date().toISOString());
  }
  return { url: `/uploads/${filename}` };
}

const SAFE_FILENAME = /^([0-9a-f-]{36})\.(jpg|png|webp|gif)$/;

export async function readUploadedImage(filename: string): Promise<{ data: Buffer; mime: string } | null> {
  const match = SAFE_FILENAME.exec(filename);
  if (!match) return null;
  const directory = imageDirectory();
  if (directory) {
    try {
      const data = await readFile(join(directory, filename));
      const kind = detectImageKind(data);
      if (kind && kind.ext === match[2]) return { data, mime: kind.mime };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        console.error("[uploads] Could not read the image from the disk.", error);
      }
    }
  }

  try {
    const row = (await db.prepare("SELECT mime, data FROM uploaded_images WHERE id = ?").get(match[1])) as
      | { mime: string; data: Buffer }
      | undefined;
    if (!row) return null;
    if (directory && detectImageKind(row.data)?.ext === match[2]) {
      await writeDiskImage(directory, filename, row.data).catch((error) =>
        console.error("[uploads] Could not copy a legacy image to the disk.", error),
      );
    }
    return row;
  } catch {
    return null;
  }
}
