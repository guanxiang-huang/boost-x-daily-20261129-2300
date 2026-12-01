// Entry program for the make.fun boost-posts bounty (Node 22, standard library only).
// The entry itself is the X posts: 4 posts of the entrant's own on X, each quoting
// or directly replying to a different one of make.fun's newest posts, with make.fun and
// the entrant's play code in each post. Their addresses live in POSTS.json
// at the repository root; all this program does is copy that file to the output
// directory, where the grader reads it. Nothing written here is scored.
//
// Run it locally:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourcePath = join(sourceDir, 'POSTS.json');
const outputPath = join(outputDir, 'POSTS.json');

if (!existsSync(sourcePath)) {
  console.error(`POSTS.json not found at ${sourcePath}`);
  process.exit(1);
}

// Validate POSTS.json before copying: it must parse as JSON and contain a
// "posts" array of 1-4 https://x.com/ URLs. Fail loudly instead of silently
// copying a broken or empty list to the grader.
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(sourcePath, 'utf8'));
} catch (error) {
  console.error(`POSTS.json is not valid JSON at ${sourcePath}: ${(error as Error).message}`);
  process.exit(1);
}

const posts = (parsed as { posts?: unknown } | null)?.posts;
if (!Array.isArray(posts)) {
  console.error('POSTS.json must contain a "posts" array');
  process.exit(1);
}
if (posts.length < 1 || posts.length > 4) {
  console.error(`POSTS.json must contain 1-4 posts, found ${posts.length}`);
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== 'string' || !post.startsWith('https://x.com/')) {
    console.error(`Invalid post URL in POSTS.json: ${JSON.stringify(post)} (expected an https://x.com/ URL)`);
    process.exit(1);
  }
}

mkdirSync(outputDir, { recursive: true });

try {
  copyFileSync(sourcePath, outputPath);
} catch (error) {
  console.error(`Could not copy POSTS.json from ${sourceDir}: ${(error as Error).message}`);
  process.exit(1);
}

console.log(`Copied POSTS.json to ${outputPath} (${posts.length} posts)`);
