#!/usr/bin/env node
// Windows-safe adapter for the optional standard Markmap engine.
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
const [input, output] = process.argv.slice(2);
if (!input || !output || !existsSync(input)) throw new Error('Usage: node markmap.mjs input.md output.html (input must exist)');
if (existsSync(output)) throw new Error('Output exists; choose a new path.');
mkdirSync(dirname(resolve(output)), { recursive: true });
const args = ['--yes', 'markmap-cli@0.18.12', resolve(input), '-o', resolve(output), '--no-open', '--offline'];
let result;
if (process.platform === 'win32') {
  // Pass argv through PowerShell single-quoted literals; never interpolate shell metacharacters.
  const quote = s => "'" + s.replaceAll("'", "''") + "'";
  const command = '& npx.cmd ' + args.map(quote).join(' ') + '; exit $LASTEXITCODE';
  result = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(command, 'utf16le').toString('base64')], { stdio: 'inherit', windowsHide: true });
} else {
  result = spawnSync('npx', args, { stdio: 'inherit' });
}
if (result.error || result.status !== 0 || !existsSync(output)) {
  console.error('Markmap export failed. The input Markdown remains available.', result.error?.message ?? '');
  process.exit(result.status || 1);
}
console.log(resolve(output));
