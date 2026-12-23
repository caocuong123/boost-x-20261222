// Boost X entry for boost-x-daily-20261222-2000: validates POSTS.json, copies it to the output directory.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");

function fail(message) {
  console.error("error: " + message);
  process.exit(1);
}

let data;
try {
  data = JSON.parse(readFileSync(postsPath, "utf8"));
} catch (err) {
  fail("cannot read or parse POSTS.json: " + err.message);
}

const posts = data && data.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail("posts must be an array of 1 to 4 URLs");
}

const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const seen = new Set();
for (const url of posts) {
  if (typeof url !== "string" || !pattern.test(url)) {
    fail("invalid post URL: " + String(url));
  }
  if (seen.has(url)) {
    fail("duplicate post URL: " + url);
  }
  seen.add(url);
}

const outDir = resolve(process.argv[2] ?? process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "out"));
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }) + "\n");
console.log("ok: " + posts.length + " post(s) written to " + join(outDir, "POSTS.json"));
