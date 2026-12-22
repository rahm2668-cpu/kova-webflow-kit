import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const pages = ['index.html', 'style-guide.html', 'customer-story.html'];
let hasError = false;

for (const page of pages) {
  const fullPath = resolve(process.cwd(), page);
  const html = readFileSync(fullPath, 'utf8');
  const issues = [];

  if (!/<title>[^<]+<\/title>/i.test(html)) {
    issues.push('Missing or empty <title>');
  }
  if (!/<meta\s[^>]*name="description"[^>]*content="[^"]+"/i.test(html)) {
    issues.push('Missing meta description');
  }
  if (!/<meta\s[^>]*property="og:title"[^>]*content="[^"]+"/i.test(html)) {
    issues.push('Missing og:title');
  }

  const h1Matches = html.match(/<h1\b[^>]*>/gi) || [];
  if (h1Matches.length !== 1) {
    issues.push(`Expected exactly 1 <h1>, found ${h1Matches.length}`);
  }

  const ldJsonRegex = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  const ldBlocks = [...html.matchAll(ldJsonRegex)];
  if (ldBlocks.length === 0) {
    issues.push('No JSON-LD structured data block found');
  } else {
    ldBlocks.forEach((match, idx) => {
      try {
        const parsed = JSON.parse(match[1]);
        if (!parsed['@context'] || !parsed['@type']) {
          issues.push(`JSON-LD block #${idx + 1} missing @context or @type`);
        }
      } catch (err) {
        issues.push(`JSON-LD block #${idx + 1} invalid JSON: ${err.message}`);
      }
    });
  }

  if (issues.length > 0) {
    hasError = true;
    console.error(`[FAIL] ${page}`);
    issues.forEach((issue) => console.error(`  - ${issue}`));
  } else {
    console.log(`[PASS] ${page} (${ldBlocks.length} JSON-LD block(s), 1 <h1>, meta OK)`);
  }
}

if (hasError) {
  process.exit(1);
}
