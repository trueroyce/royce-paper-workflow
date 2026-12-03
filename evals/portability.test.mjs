import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, cpSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const source = fileURLToPath(new URL('../skills/royce-paper-workflow/', import.meta.url));

test('the Codex installation resumes an unchanged Claude-layout checkpoint', t => {
  const root = mkdtempSync(join(tmpdir(), 'royce-portable-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const scripts = ['.claude', '.agents'].map(host => {
    const dest = join(root, host, 'skills', 'royce-paper-workflow');
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(source, dest, { recursive: true });
    return join(dest, 'scripts', 'checkpoint.mjs');
  });
  const [claudeLayout, codexLayout] = scripts;
  mkdirSync(join(root, '.royce-run'));
  writeFileSync(join(root, 'research.md'), '# Confirmed synthetic design\nUse identical units for paired comparisons.\n');
  const run = '.royce-run/demo';
  const cli = (script, ...args) => {
    const result = spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 0, result.error?.message || result.stderr);
    return JSON.parse(result.stdout);
  };
  cli(claudeLayout, 'start', run, 'Can the same run be resumed across hosts?');
  const before = cli(claudeLayout, 'record', run, 'research', 'research.md', 'Confirmed synthetic design');
  assert.equal(before.next, 'screen');
  const snapshot = join(root, run, before.latest.artifact);
  const bytes = readFileSync(snapshot);
  assert.deepEqual(cli(codexLayout, 'resume', run), before);
  assert.deepEqual(readFileSync(snapshot), bytes);
});
