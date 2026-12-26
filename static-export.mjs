// Runs after `next build`. Next exports the default locale under out/en/, but its
// public URLs have no prefix (/tools, not /en/tools), which middleware used to
// handle. Move those files to the root so any plain file host serves them.
import { cpSync, rmSync, existsSync, readdirSync } from 'node:fs';

cpSync('out/en', 'out', { recursive: true });
rmSync('out/en', { recursive: true });
cpSync('out/en.html', 'out/index.html');
cpSync('out/en.txt', 'out/index.txt');
rmSync('out/en.html');
rmSync('out/en.txt');

// Drop the internal debug page, and the per-segment prefetch files (8 per page, unused:
// i18n/routing.ts turns prefetch off) that would exceed the host's file limit.
for (const f of readdirSync('out', { recursive: true })) {
    if (/(^|\/)(strategy-debug(\.|$)|__next\.[^/]*\.txt$)/.test(f)) rmSync(`out/${f}`, { recursive: true, force: true });
}

for (const f of ['index.html', '404.html', 'tools.html', 'tools/json-formatter.html', 'hi.html', '_redirects']) {
    if (!existsSync(`out/${f}`)) throw new Error(`static export is missing out/${f}`);
}

const count = readdirSync('out', { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).length;
console.log(`static export: ${count} files`);
if (count > 20000) throw new Error('over the 20,000-file limit of Cloudflare Pages free plan');
