import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function readPayload() {
  try {
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function normalizeTarget(rawPath, repoRoot) {
  if (typeof rawPath !== 'string' || rawPath.trim() === '') return '';
  const trimmed = rawPath.trim();
  const resolved = path.isAbsolute(trimmed)
    ? path.relative(repoRoot, path.resolve(trimmed))
    : trimmed;
  return resolved.replaceAll('\\', '/').replace(/^\.\//, '');
}

const payload = readPayload();
const args = payload.toolCall?.args ?? payload.args ?? payload;
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = payload.cwd || payload.workspacePaths?.[0] || path.resolve(scriptDir, '..', '..');

const rawPath = args.TargetFile ?? args.Path ?? args.AbsolutePath ?? '';
const target = normalizeTarget(rawPath, repoRoot);

if (/(?:^|\/)js\/vendor\/[^/]+\.min\.js$/i.test(target)) {
  console.log(
    JSON.stringify({
      decision: 'deny',
      reason: 'Vendored UMD bundles in js/vendor/*.min.js must never be modified.',
    })
  );
  process.exit(0);
}

if (/(?:^|\/)(?:vercel\.json|package\.json)$/i.test(target)) {
  console.log(
    JSON.stringify({
      decision: 'force_ask',
      reason:
        'Editing vercel.json or package.json risks breaking zero-build Vercel deployment. Confirm explicitly.',
    })
  );
  process.exit(0);
}

console.log(JSON.stringify({ decision: 'allow' }));
