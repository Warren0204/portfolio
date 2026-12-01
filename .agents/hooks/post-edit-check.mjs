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

function runNpx(repoRoot, label, args) {
  const isWin = process.platform === 'win32';
  const command = isWin ? 'cmd.exe' : 'npx';
  const commandArgs = isWin
    ? ['/d', '/c', 'npx', '--no-install', ...args]
    : ['--no-install', ...args];
  const result = spawnSync(command, commandArgs, {
    cwd: repoRoot,
    encoding: 'utf8',
    timeout: 25000,
  });

  if (result.status !== 0) {
    const combined = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();
    const snippet = combined.split(/\r?\n/).slice(0, 15).join('\n');
    if (snippet) {
      process.stderr.write(`[post-edit-check] ${label} failed:\n${snippet}\n`);
    } else {
      process.stderr.write(
        `[post-edit-check] ${label} failed (exit ${result.status ?? 'error'}).\n`
      );
    }
  }
}

try {
  const payload = readPayload();
  if (!payload.error) {
    const args = payload.toolCall?.args ?? payload.args ?? payload;
    const rawPath = args.TargetFile ?? args.Path ?? args.AbsolutePath ?? '';

    if (typeof rawPath === 'string' && rawPath.trim() !== '') {
      const scriptDir = path.dirname(fileURLToPath(import.meta.url));
      const repoRoot =
        payload.cwd || payload.workspacePaths?.[0] || path.resolve(scriptDir, '..', '..');
      const absPath = path.isAbsolute(rawPath)
        ? path.resolve(rawPath)
        : path.resolve(repoRoot, rawPath);
      const relPath = path.relative(repoRoot, absPath).replaceAll('\\', '/');

      const isInsideRepo = !relPath.startsWith('..') && !path.isAbsolute(relPath);
      const isIgnored =
        relPath.startsWith('node_modules/') || /(?:^|\/)js\/vendor\/[^/]+\.min\.js$/i.test(relPath);

      if (isInsideRepo && !isIgnored && fs.existsSync(absPath) && fs.statSync(absPath).isFile()) {
        const ext = path.extname(relPath).toLowerCase();

        if (ext === '.js' || ext === '.mjs') {
          const eslintTarget =
            relPath.startsWith('js/') ||
            relPath === 'tools/font-metrics.js' ||
            relPath === 'eslint.config.mjs' ||
            relPath.startsWith('.agents/');
          if (eslintTarget) {
            runNpx(repoRoot, `eslint ${relPath}`, ['eslint', relPath]);
          }
          runNpx(repoRoot, `prettier ${relPath}`, ['prettier', '--check', relPath]);
        } else if (ext === '.css') {
          if (relPath.startsWith('css/')) {
            runNpx(repoRoot, `stylelint ${relPath}`, ['stylelint', relPath]);
          }
          runNpx(repoRoot, `prettier ${relPath}`, ['prettier', '--check', relPath]);
        } else if (ext === '.html' || ext === '.json' || ext === '.md') {
          runNpx(repoRoot, `prettier ${relPath}`, ['prettier', '--check', relPath]);
        }
      }
    }
  }
} catch (error) {
  process.stderr.write(`[post-edit-check] unexpected error: ${error.message}\n`);
} finally {
  console.log('{}');
}
