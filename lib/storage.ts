import "server-only";
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";

/** Private course files on local disk: <STORAGE_DIR>/<course_id>/<file name>. */

export const MAX_FILE_BYTES = 50 * 1024 * 1024;

const root = path.resolve(/* turbopackIgnore: true */ process.env.STORAGE_DIR || "storage");

/** Resolves a stored object path, refusing anything that escapes the storage root. */
function resolve(objectPath: string) {
  const full = path.resolve(/* turbopackIgnore: true */ root, objectPath);
  if (!full.startsWith(root + path.sep)) throw new Error("Invalid file path.");
  return full;
}

export async function saveFile(objectPath: string, data: Buffer) {
  const full = resolve(objectPath);
  await mkdir(/* turbopackIgnore: true */ path.dirname(full), { recursive: true });
  await writeFile(/* turbopackIgnore: true */ full, data, { flag: "wx" }); // never overwrite
}

export async function removeFiles(objectPaths: string[]) {
  await Promise.all(objectPaths.map((p) => rm(/* turbopackIgnore: true */ resolve(p), { force: true })));
}

/** Removes a course's whole folder. */
export async function removeFolder(folder: string) {
  await rm(/* turbopackIgnore: true */ resolve(folder), { recursive: true, force: true });
}

/** Deletes every file in a folder except `keep` (an object path, or null to empty the folder). */
export async function removeFolderExcept(folder: string, keep: string | null) {
  const names = await readdir(/* turbopackIgnore: true */ resolve(folder)).catch(() => [] as string[]);
  await removeFiles(names.map((name) => `${folder}/${name}`).filter((p) => p !== keep));
}

/** Opens a stored file for streaming, or null if it does not exist. */
export async function openFile(objectPath: string) {
  const full = resolve(objectPath);
  try {
    const info = await stat(/* turbopackIgnore: true */ full);
    if (!info.isFile()) return null;
    const stream = Readable.toWeb(createReadStream(/* turbopackIgnore: true */ full)) as ReadableStream;
    return { stream, size: info.size };
  } catch {
    return null;
  }
}
