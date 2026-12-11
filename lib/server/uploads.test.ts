import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { copyLegacyUploadsToDisk, readUploadedImage, saveUploadedImage } from "./uploads";

const db = vi.hoisted(() => ({ prepare: vi.fn(), get: vi.fn(), run: vi.fn(), all: vi.fn() }));
vi.mock("@/lib/db/client", () => ({ db }));

const image = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
const legacyFilename = "dff7e84a-3242-4002-b33f-e4fa3313fbe8.jpg";

describe("product image storage", () => {
  let directory: string;

  beforeEach(async () => {
    vi.resetAllMocks();
    db.prepare.mockReturnValue(db);
    directory = await mkdtemp(join(tmpdir(), "karimoglu-uploads-"));
    vi.stubEnv("KARIMOGLU_UPLOAD_DIR", directory);
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(directory, { recursive: true, force: true });
  });

  it("writes and serves new images on disk without querying the database", async () => {
    const saved = await saveUploadedImage(image);
    expect(saved).toHaveProperty("url");
    if (!("url" in saved)) throw new Error(saved.error);
    const filename = basename(saved.url);

    expect(await readFile(join(directory, filename))).toEqual(image);
    expect(await readUploadedImage(filename)).toEqual({ data: image, mime: "image/jpeg" });
    expect(db.prepare).not.toHaveBeenCalled();
  });

  it("keeps a legacy URL and copies the original image when first read", async () => {
    db.get.mockResolvedValueOnce({ data: image, mime: "image/jpeg" });
    expect(await readUploadedImage(legacyFilename)).toEqual({ data: image, mime: "image/jpeg" });
    expect(await readFile(join(directory, legacyFilename))).toEqual(image);
    expect(await readUploadedImage(legacyFilename)).toEqual({ data: image, mime: "image/jpeg" });
    expect(db.get).toHaveBeenCalledTimes(1);
  });

  it("copies unrequested legacy images and skips existing files on a retry", async () => {
    const rows = [{ id: legacyFilename.slice(0, -4), mime: "image/jpeg" }];
    db.all.mockResolvedValueOnce(rows).mockResolvedValueOnce([]);
    db.get.mockResolvedValueOnce({ data: image });
    expect(await copyLegacyUploadsToDisk()).toBe(1);
    expect(await readFile(join(directory, legacyFilename))).toEqual(image);

    db.all.mockResolvedValueOnce(rows).mockResolvedValueOnce([]);
    expect(await copyLegacyUploadsToDisk()).toBe(0);
    expect(db.get).toHaveBeenCalledTimes(1);
  });

  it("uses the original database backend when the disk path is unset", async () => {
    delete process.env.KARIMOGLU_UPLOAD_DIR;
    expect(await saveUploadedImage(image)).toHaveProperty("url");
    expect(db.run).toHaveBeenCalledOnce();
  });
});
