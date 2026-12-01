import fs from 'node:fs';

function readPayload() {
  try {
    const raw = fs.readFileSync(0, 'utf8').trim();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function extractCommitSubject(command) {
  const match = command.match(
    /(?:^|\s)(?:-m|--message)(?:\s+|=)(?:"((?:\\.|[^"\\])*)"|'([^']*)'|(\S+))/
  );
  if (!match) return null;
  const message = (match[1] ?? match[2] ?? match[3] ?? '').replace(/\\"/g, '"').trim();
  return message.split(/\r?\n/)[0].trim();
}

function emit(decision, reason) {
  const output = reason ? { decision, reason } : { decision };
  console.log(JSON.stringify(output));
  process.exit(0);
}

const payload = readPayload();
const args = payload.toolCall?.args ?? payload.args ?? payload;
const command = String(args.CommandLine ?? args.command ?? '');

if (/\bgit\b(?:\s+-[A-Za-z]\s+\S+|\s+--[\w-]+(?:=\S+)?)*\s+commit\b/i.test(command)) {
  if (/co-authored-by\s*:/i.test(command)) {
    emit('deny', 'Git commits must not include Co-Authored-By or assistant attribution.');
  }

  const subject = extractCommitSubject(command);
  if (subject !== null) {
    if (
      /^(?:feat|fix|chore|docs|style|refactor|perf|test|build|ci|revert)(?:\([^)]*\))?!?:/i.test(
        subject
      )
    ) {
      emit(
        'deny',
        `Commit message "${subject}" uses a conventional-commit prefix. Use 2 to 4 plain words instead.`
      );
    }

    if (/[.!?;:]$/.test(subject)) {
      emit('deny', `Commit message "${subject}" must not end with trailing punctuation.`);
    }

    const words = subject.split(/\s+/).filter(Boolean);
    if (words.length < 2 || words.length > 4) {
      emit(
        'deny',
        `Commit message "${subject}" has ${words.length} words; this repository requires 2 to 4 plain words.`
      );
    }
  }
}

if (
  /\bgit\b[^\r\n]*?(?:--force\b|--force-with-lease\b|\s-f\b|\breset\s+--hard\b|\bclean\s+-[a-z]*f)/i.test(
    command
  )
) {
  emit(
    'force_ask',
    'Destructive git flag detected (--force, reset --hard, or clean -f). Confirm explicitly.'
  );
}

if (
  /\b(?:rm|del|erase|remove-item|ri|unlink|git\s+rm)\b[^\r\n]*(?:js[\\/]vendor(?:[\\/][^\s'"]*\.min\.js|[\\/]?|\s|$)|\.min\.js\b)/i.test(
    command
  )
) {
  emit(
    'force_ask',
    'Deleting vendored GSAP files in js/vendor/*.min.js breaks site motion. Confirm explicitly.'
  );
}

emit('allow');
