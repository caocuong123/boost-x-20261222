// Boost X entry for 23/12/2026 (boost-x-daily-20261222-2000).
// Validate the post list in POSTS.json, then copy it to the output dir
// named by MAKEFUN_OUTPUT_DIR or the first argument, never the repo dir.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");
const postPattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

let raw = "";
try {
  raw = readFileSync(postsPath, "utf8");
} catch {
  fail(`cannot read ${postsPath}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail("POSTS.json is not valid JSON");
}

const posts = (parsed as { posts?: unknown })?.posts;
if (!Array.isArray(posts) || posts.length === 0) {
  fail("POSTS.json must hold a non-empty posts array");
}
if (posts.length > 4) {
  fail("Boost X allows at most 4 posts per entry");
}

const seen = new Set<string>();
for (const post of posts as unknown[]) {
  if (typeof post !== "string" || !postPattern.test(post)) {
    fail(`invalid post URL: ${String(post)}`);
  }
  if (seen.has(post)) {
    fail(`duplicate post URL: ${post}`);
  }
  seen.add(post);
}

const outDir = resolve(
  process.argv[2] ?? process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "out"),
);
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "POSTS.json");
writeFileSync(outPath, JSON.stringify({ posts }, null, 2) + "\n");
console.log(`ok: ${posts.length} post(s) written to ${outPath}`);
