import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function readPayload() {
  try {
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function emit(decision, reason) {
  const output = reason ? { decision, reason } : { decision };
  console.log(JSON.stringify(output));
  process.exit(0);
}

function getModifiedSourceFiles(repoRoot) {
  const result = spawnSync('git', ['status', '--porcelain'], {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 10000,
  });

  if (result.status !== 0 || !result.stdout) return [];

  const sourceExt = /\.(?:js|mjs|css|html|json|md)$/i;
  const files = [];

  for (const line of result.stdout.split(/\r?\n/)) {
    if (line.length < 4) continue;
    let filePath = line.slice(3).trim();
    if (filePath.includes(' -> ')) {
      filePath = filePath.split(' -> ').pop().trim();
    }
    filePath = filePath.replace(/^"|"$/g, '').replaceAll('\\', '/');
    if (
      sourceExt.test(filePath) &&
      !filePath.startsWith('node_modules/') &&
      filePath !== 'package-lock.json'
    ) {
      files.push(filePath);
    }
  }

  return files;
}

function runNpmScript(repoRoot, scriptName) {
  const isWin = process.platform === 'win32';
  const command = isWin ? 'cmd.exe' : 'npm';
  const commandArgs = isWin ? ['/d', '/c', 'npm', 'run', scriptName] : ['run', scriptName];
  const result = spawnSync(command, commandArgs, {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 50000,
  });

  if (result.status === 0) return null;
  const combined = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();
  const excerpt = combined.split(/\r?\n/).slice(-12).join('\n');
  return `npm run ${scriptName} failed:\n${excerpt || `exit code ${result.status ?? 'error'}`}`;
}

const payload = readPayload();

if (
  payload.continuationActive ||
  payload.terminationReason === 'USER_CANCELED' ||
  payload.terminationReason === 'ERROR'
) {
  emit('stop');
}

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = payload.cwd || payload.workspacePaths?.[0] || path.resolve(scriptDir, '..', '..');
const modified = getModifiedSourceFiles(repoRoot);

if (modified.length === 0) {
  emit('stop');
}

const failures = [];
const lintFailure = runNpmScript(repoRoot, 'lint');
if (lintFailure) failures.push(lintFailure);

const formatFailure = runNpmScript(repoRoot, 'format:check');
if (formatFailure) failures.push(formatFailure);

if (failures.length > 0) {
  emit(
    'continue',
    `Verification failed for modified source files. Fix these errors before finishing:\n\n${failures.join('\n\n')}`
  );
}

emit('stop');
