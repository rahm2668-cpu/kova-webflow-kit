import { cpSync, existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = process.cwd();
const version = 'v1.0.0';
const packageName = `kova-webflow-kit-${version}`;
const releaseDir = resolve(root, 'release');
const stageDir = resolve(releaseDir, packageName);
const zipPath = resolve(releaseDir, `${packageName}.zip`);

const requiredFiles = [
  'LICENSE.md',
  'README.md',
  'docs/START-HERE.md',
  'dist-kit/kova-kit.iife.js',
  'design/kova.fig',
  'design/kova.figcraft',
  'docs/cms/01-integration-categories.csv',
  'docs/cms/02-integrations.csv',
  'docs/cms/03-customer-stories.csv',
  'docs/templates/gtm-kova-container.json',
  'docs/templates/airtable-leads-schema.csv',
  'docs/webflow-assets/kova-logo-mark.svg',
  'docs/webflow-assets/kova-titanium-card.svg',
];

for (const rel of requiredFiles) {
  const full = resolve(root, rel);
  if (!existsSync(full)) {
    console.error(`Missing required release file: ${rel}`);
    console.error('Run "npm run build:kit" first if dist-kit/kova-kit.iife.js is missing.');
    process.exit(1);
  }
}

rmSync(stageDir, { recursive: true, force: true });
rmSync(zipPath, { force: true });
mkdirSync(stageDir, { recursive: true });

const copies = [
  { src: 'docs/START-HERE.md', dest: 'START-HERE.md' },
  { src: 'LICENSE.md', dest: 'LICENSE.md' },
  { src: 'README.md', dest: 'README.md' },
  { src: 'index.html', dest: 'index.html' },
  { src: 'style-guide.html', dest: 'style-guide.html' },
  { src: 'customer-story.html', dest: 'customer-story.html' },
  { src: 'package.json', dest: 'package.json' },
  { src: 'package-lock.json', dest: 'package-lock.json' },
  { src: 'vite.config.js', dest: 'vite.config.js' },
  { src: 'vite.kit.config.js', dest: 'vite.kit.config.js' },
  { src: 'vercel.json', dest: 'vercel.json' },
  { src: 'dist-kit/kova-kit.iife.js', dest: 'dist-kit/kova-kit.iife.js' },
  { src: 'design/kova.fig', dest: 'design/kova.fig' },
  { src: 'design/kova.figcraft', dest: 'design/kova.figcraft' },
  { src: 'docs/cms', dest: 'docs/cms' },
  { src: 'docs/templates', dest: 'docs/templates' },
  { src: 'docs/webflow-assets', dest: 'docs/webflow-assets' },
  { src: 'docs/webflow-build-guide.md', dest: 'docs/webflow-build-guide.md' },
  { src: 'docs/automation-and-analytics-setup.md', dest: 'docs/automation-and-analytics-setup.md' },
  { src: 'public', dest: 'public' },
  { src: 'src', dest: 'src' },
  { src: 'scripts', dest: 'scripts' },
  { src: 'tests', dest: 'tests' },
];

for (const item of copies) {
  const srcPath = resolve(root, item.src);
  const destPath = resolve(stageDir, item.dest);
  cpSync(srcPath, destPath, { recursive: true });
}

if (process.platform === 'win32') {
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path '${stageDir.replaceAll("'", "''")}\\*' -DestinationPath '${zipPath.replaceAll("'", "''")}' -Force`,
    ],
    { stdio: 'inherit' }
  );
} else {
  execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: stageDir, stdio: 'inherit' });
}

rmSync(stageDir, { recursive: true, force: true });

const sizeBytes = statSync(zipPath).size;
console.log(`Packaged ${zipPath} (${(sizeBytes / 1024).toFixed(1)} kB)`);
