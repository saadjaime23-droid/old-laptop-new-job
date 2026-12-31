import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build, readers } from '../scripts/build.js';
import { loadJobs, loadShared } from '../scripts/jobs.js';
import { parseCode } from '../web/spec.js';

const windows = process.platform === 'win32';

/** Runs the real script on this very computer, without opening a browser. */
function run() {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lap-')), windows ? 'r.ps1' : 'r.sh');
  if (windows) {
    fs.writeFileSync(file, readers.windows.replace(/^Start-Process.*$/m, ''));
    return execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', file], { encoding: 'utf8' });
  }
  fs.writeFileSync(file, readers.unix.replace(/^\$open .*$/m, ''));
  return execFileSync('sh', [file], { encoding: 'utf8' });
}

test('The reader works on this computer and its line is understood', () => {
  const out = run();
  const line = out.split(/\r?\n/).find((l) => l.includes('ram='));
  assert.ok(line, `no line in: ${out}`);
  console.log(`  ${line}`);
  const spec = parseCode(line);
  assert.ok(spec.ram >= 1 && spec.ram < 4096, `ram ${spec.ram}`);
  assert.ok(spec.cores >= 1);
  assert.ok(['x64', 'arm'].includes(spec.arch), `arch ${spec.arch}`);
});

test('The readers only read', () => {
  for (const code of Object.values(readers)) assert.ok(!/SerialNumber|UserName|whoami|\$USER|curl|wget|Invoke-WebRequest|Invoke-RestMethod|Remove-|Set-Item|\brm\b|sudo/i.test(code));
});

test('The page is one file that loads nothing from outside', () => {
  for (const lang of ['en', 'es']) {
    const html = build(lang);
    // The canonical and alternate links are addresses for search engines, not something the page loads.
    assert.ok(!/<script[^>]+src=|<link rel="(?!canonical|alternate)[^>]+href="(?!data:)|@import|url\((?!["']?data:|#|\$)/.test(html));
    assert.ok(html.includes('OLD_LAPTOP') && html.includes(`<html lang="${lang}">`));
  }
});

test('The commands of the guides are valid shell', { skip: windows }, () => {
  const steps = [...Object.values(loadShared()), ...loadJobs().flatMap((j) => [...j.setup.steps, ...(j.otherwise?.setup?.steps ?? [])])];
  for (const cmd of steps.flatMap((s) => s.cmd ?? [])) {
    if (/^(https?:|smb:|\\\\|\{ip\}$)/.test(cmd)) continue; // an address, not a command
    const { status, stderr } = spawnSync('bash', ['-n', '-c', cmd.replaceAll('{user}', 'mary').replaceAll('{ip}', '192.168.1.50')], { encoding: 'utf8' });
    assert.equal(status, 0, `${cmd}\n${stderr}`);
  }
});
