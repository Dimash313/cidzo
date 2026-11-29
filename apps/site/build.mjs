import { mkdir, mkdtemp, open, rename, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { isAbsolute, join } from "node:path";
import { readReview, validate } from "./src/build/contract.ts";
import { maxBytes, reject } from "./src/build/json.ts";
import { dictionaries } from "./src/content/dictionaries.ts";
import { render } from "./src/build/render.mjs";

const root = fileURLToPath(new URL("./", import.meta.url));
async function readBounded(path) {
  const file = await open(path, "r");
  try {
    if ((await file.stat()).size > maxBytes) reject("input", "size");
    const bytes = Buffer.alloc(maxBytes);
    let offset = 0;
    while (offset < maxBytes) {
      const { bytesRead } = await file.read(bytes, offset, maxBytes - offset, null);
      if (!bytesRead) break;
      offset += bytesRead;
    }
    if ((await file.stat()).size !== offset) reject("input", "size");
    return bytes.subarray(0, offset);
  } finally { await file.close(); }
}

async function main() {
  const mode = process.env.CIDZO_BUILD_MODE;
  let input = join(root, "src/content/preview.json");
  let review = { destinations: [] };
  if (mode === "production") {
    const directory = process.env.CIDZO_RELEASE_DIRECTORY;
    if (!directory || !isAbsolute(directory)) reject("review", "required-for-publication");
    input = join(directory, "input.json");
    review = readReview(await readBounded(join(directory, "review.json")));
  }
  const site = await validate(await readBounded(input), mode, dictionaries, review);
  const lock = join(root, ".site-build-lock");
  await mkdir(lock);
  try {
    const temp = await mkdtemp(join(root, ".site-candidate-"));
    const next = join(temp, "next");
    const previous = join(temp, "previous");
    const dist = join(root, "dist");
    let retainBackup = false;
    try {
      await render(site, next);
      let hadPrevious = true;
      try { await rename(dist, previous); } catch (err) {
        if (err.code !== "ENOENT") throw err;
        hadPrevious = false;
      }
      try { await rename(next, dist); } catch (err) {
        if (hadPrevious) {
          retainBackup = true;
          await rename(previous, dist);
          retainBackup = false;
        }
        throw err;
      }
    } finally { if (!retainBackup) await rm(temp, { recursive: true, force: true }); }
  } finally { await rm(lock, { recursive: true }); }
}
try { await main(); } catch (error) {
  const diagnostic = error instanceof Error && /^[a-zA-Z0-9.[\]]+ \/ [a-z-]+$/.test(error.message);
  console.error(diagnostic ? error.message : "build / failed");
  process.exitCode = 1;
}
