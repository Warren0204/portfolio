import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..', '..', '..', '..');
const JS_DIR = path.join(REPO_ROOT, 'js');
const CSS_DIR = path.join(REPO_ROOT, 'css');
const CSS_MANIFEST = path.join(CSS_DIR, 'main.css');
const MAX_LOGIC_LINES = 150;

const ALLOWED_IMPORTS = Object.freeze({
  vendor: new Set(),
  data: new Set(),
  core: new Set(['core', 'vendor']),
  components: new Set(['components', 'core', 'data']),
  sections: new Set(['sections', 'components', 'core', 'data']),
  entry: new Set(['entry', 'core', 'data', 'components', 'sections']),
});

const CSS_GROUP_ORDER = Object.freeze({
  base: 0,
  layout: 1,
  components: 2,
  sections: 3,
  utilities: 4,
});

const toPosix = (filePath) => filePath.split(path.sep).join('/');
const relFromRoot = (absPath) => toPosix(path.relative(REPO_ROOT, absPath));

function walkFiles(dir, ext) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, ext));
    } else if (entry.isFile() && entry.name.endsWith(ext)) {
      results.push(full);
    }
  }
  return results.sort();
}

function classifyLayer(relPath) {
  if (relPath.startsWith('js/vendor/')) return 'vendor';
  if (relPath.startsWith('js/data/')) return 'data';
  if (relPath.startsWith('js/core/')) return 'core';
  if (relPath.startsWith('js/components/')) return 'components';
  if (relPath.startsWith('js/sections/')) return 'sections';
  if (relPath.startsWith('js/')) return 'entry';
  return 'other';
}

/* Strip JS comments while preserving string literals and line count. */
function stripJsComments(source) {
  return source.replace(
    /\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`/g,
    (match) => (match.startsWith('/') ? match.replace(/[^\r\n]/g, ' ') : match)
  );
}

function extractImports(strippedSource) {
  const specs = [];
  const patterns = [
    /\b(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g,
    /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ];
  for (const regex of patterns) {
    let match;
    while ((match = regex.exec(strippedSource)) !== null) {
      const line = strippedSource.slice(0, match.index).split(/\r?\n/).length;
      specs.push({ specifier: match[1], line });
    }
  }
  return specs;
}

function countLines(source) {
  if (source.length === 0) return 0;
  const trimmed = source.endsWith('\n') ? source.slice(0, -1) : source;
  return trimmed.split(/\r?\n/).length;
}

function checkJsArchitecture(errors, warnings) {
  const jsFiles = walkFiles(JS_DIR, '.js').filter((file) => !file.endsWith('.min.js'));
  const graph = new Map();

  for (const absPath of jsFiles) {
    const relPath = relFromRoot(absPath);
    const layer = classifyLayer(relPath);
    const raw = fs.readFileSync(absPath, 'utf8');
    const stripped = stripJsComments(raw);
    const neighbors = [];

    if (layer !== 'data' && layer !== 'vendor') {
      const lines = countLines(raw);
      if (lines > MAX_LOGIC_LINES) {
        warnings.push(`${relPath}: ${lines} lines (target <= ${MAX_LOGIC_LINES})`);
      }
    }

    const sinkRegex =
      /\.\s*(?:innerHTML|outerHTML)\b|\binsertAdjacentHTML\s*\(|\bdocument\.write(?:ln)?\s*\(/g;
    let sinkMatch;
    while ((sinkMatch = sinkRegex.exec(stripped)) !== null) {
      const line = stripped.slice(0, sinkMatch.index).split(/\r?\n/).length;
      errors.push(`${relPath}:${line} forbidden HTML sink "${sinkMatch[0].trim()}"`);
    }

    for (const { specifier, line } of extractImports(stripped)) {
      if (specifier.endsWith('.min.js')) {
        errors.push(`${relPath}:${line} must not ES-import vendored UMD bundle "${specifier}"`);
      }

      if (!specifier.startsWith('.')) {
        errors.push(
          `${relPath}:${line} bare import "${specifier}" is not allowed (zero-build ESM)`
        );
        continue;
      }

      const resolvedAbs = path.resolve(path.dirname(absPath), specifier);
      const targetRel = relFromRoot(resolvedAbs);
      if (!fs.existsSync(resolvedAbs)) {
        errors.push(`${relPath}:${line} unresolved import "${specifier}" -> ${targetRel}`);
        continue;
      }

      neighbors.push(targetRel);
      const targetLayer = classifyLayer(targetRel);
      const allowed = ALLOWED_IMPORTS[layer];

      if (allowed && !allowed.has(targetLayer)) {
        errors.push(
          `${relPath}:${line} layer violation (${layer} -> ${targetLayer}): imports ${targetRel}`
        );
      }

      if (targetLayer === 'vendor' && relPath !== 'js/core/animate.js') {
        errors.push(
          `${relPath}:${line} vendor isolation violation: only js/core/animate.js may import ${targetRel}`
        );
      }
    }

    graph.set(relPath, neighbors);
  }

  /* Detect circular imports via 3-color DFS. */
  const state = new Map();
  const stack = [];
  const reportedCycles = new Set();

  function dfs(node) {
    state.set(node, 1);
    stack.push(node);

    for (const next of graph.get(node) || []) {
      const nextState = state.get(next) || 0;
      if (nextState === 1) {
        const startIdx = stack.indexOf(next);
        const cycle = [...stack.slice(startIdx), next];
        const key = [...cycle].slice(0, -1).sort().join('|');
        if (!reportedCycles.has(key)) {
          reportedCycles.add(key);
          errors.push(`Circular import: ${cycle.join(' -> ')}`);
        }
      } else if (nextState === 0 && graph.has(next)) {
        dfs(next);
      }
    }

    stack.pop();
    state.set(node, 2);
  }

  for (const node of graph.keys()) {
    if (!state.get(node)) dfs(node);
  }

  return jsFiles.length;
}

function checkCssManifest(errors) {
  const raw = fs.readFileSync(CSS_MANIFEST, 'utf8');
  const stripped = raw.replace(/\/\*[\s\S]*?\*\//g, '');
  const importRegex = /@import\s+(?:url\(\s*['"]([^'"]+)['"]\s*\)|['"]([^'"]+)['"])\s*;/g;

  const imported = [];
  let match;
  while ((match = importRegex.exec(stripped)) !== null) {
    imported.push(match[1] || match[2]);
  }

  const leftover = stripped.replace(importRegex, '').trim();
  if (leftover.length > 0) {
    errors.push('css/main.css must contain @import statements only (found non-import CSS rules)');
  }

  const seen = new Set();
  let lastGroupRank = -1;

  for (const target of imported) {
    const normalized = toPosix(target);
    if (seen.has(normalized)) {
      errors.push(`css/main.css duplicate import "${normalized}"`);
    }
    seen.add(normalized);

    const absTarget = path.resolve(CSS_DIR, normalized);
    if (!fs.existsSync(absTarget)) {
      errors.push(`css/main.css broken import "${normalized}" (file not found)`);
      continue;
    }

    const group = normalized.split('/')[0];
    const rank = CSS_GROUP_ORDER[group];
    if (rank === undefined) {
      errors.push(`css/main.css unknown cascade group "${group}" in "${normalized}"`);
    } else if (rank < lastGroupRank) {
      errors.push(
        `css/main.css cascade order violation: "${normalized}" appears after a later group`
      );
    } else {
      lastGroupRank = rank;
    }
  }

  if (
    imported.length === 0 ||
    toPosix(imported[imported.length - 1]) !== 'utilities/safe-area.css'
  ) {
    errors.push('css/main.css must import "utilities/safe-area.css" strictly last');
  }

  const diskCssFiles = walkFiles(CSS_DIR, '.css')
    .filter((file) => path.resolve(file) !== path.resolve(CSS_MANIFEST))
    .map((file) => toPosix(path.relative(CSS_DIR, file)));

  for (const diskFile of diskCssFiles) {
    if (!seen.has(diskFile)) {
      errors.push(`Unimported stylesheet: css/${diskFile} is missing from css/main.css`);
    }
  }

  return diskCssFiles.length;
}

const errors = [];
const warnings = [];
const jsCount = checkJsArchitecture(errors, warnings);
const cssCount = checkCssManifest(errors);

console.log(`Checked ${jsCount} JS modules and ${cssCount} CSS partials.`);

if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const warning of warnings) console.log(`  WARN  ${warning}`);
}

if (errors.length > 0) {
  console.error(`\nErrors (${errors.length}):`);
  for (const error of errors) console.error(`  ERR   ${error}`);
  process.exit(1);
}

console.log('\nLayer and manifest checks passed with 0 errors.');
