import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.resolve(__dirname, '../bin/resale-crossposter');
const FIXTURE = path.resolve(__dirname, './fixtures/sample-sku.json');

function runCli(args, inputFile = FIXTURE) {
  return new Promise((resolve, reject) => {
    const proc = spawn('node', [BIN, inputFile, ...args], { encoding: 'utf8' });
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (chunk) => (stdout += chunk));
    proc.stderr.on('data', (chunk) => (stderr += chunk));
    proc.on('close', (code) => resolve({ code, stdout, stderr }));
    proc.on('error', reject);
  });
}

test('CLI drafts both platforms by default and writes to stdout', async () => {
  const { code, stdout } = await runCli([]);
  assert.strictEqual(code, 0);
  assert.ok(stdout.includes('=== eBay Listing ==='), 'missing eBay section');
  assert.ok(stdout.includes('=== Amazon Listing ==='), 'missing Amazon section');
  assert.ok(stdout.includes('CAM-CANON-M50-001'), 'missing SKU');
  assert.ok(stdout.includes('Title ('), 'missing title line');
});

test('CLI --platform ebay only emits the eBay section', async () => {
  const { code, stdout } = await runCli(['--platform', 'ebay']);
  assert.strictEqual(code, 0);
  assert.ok(stdout.includes('=== eBay Listing ==='));
  assert.ok(!stdout.includes('=== Amazon Listing ==='));
});

test('CLI --platform amazon only emits the Amazon section', async () => {
  const { code, stdout } = await runCli(['--platform', 'amazon']);
  assert.strictEqual(code, 0);
  assert.ok(stdout.includes('=== Amazon Listing ==='));
  assert.ok(!stdout.includes('=== eBay Listing ==='));
});

test('CLI --output writes to a file', async () => {
  const outFile = path.resolve(__dirname, './test-output.txt');
  try {
    const { code, stdout } = await runCli(['--output', outFile, '--format', 'json']);
    assert.strictEqual(code, 0);
    assert.strictEqual(stdout, '');
    const content = fs.readFileSync(outFile, 'utf8');
    const parsed = JSON.parse(content);
    assert.ok(Array.isArray(parsed));
    assert.ok(parsed.some((d) => d.platform === 'ebay'));
    assert.ok(parsed.some((d) => d.platform === 'amazon'));
  } finally {
    if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
  }
});

test('CLI --help exits 0 and shows usage', async () => {
  const { code, stdout } = await runCli(['--help']);
  assert.strictEqual(code, 0);
  assert.ok(stdout.includes('Usage:'));
  assert.ok(stdout.includes('--llm-endpoint'));
});

test('CLI with no SKU file exits 2', async () => {
  const proc = spawn('node', [BIN], { encoding: 'utf8' });
  let stderr = '';
  proc.stderr.on('data', (chunk) => (stderr += chunk));
  const code = await new Promise((resolve) => proc.on('close', resolve));
  assert.strictEqual(code, 2);
  assert.ok(stderr.includes('SKU file is required'));
});

test('CLI --format json emits valid JSON with platform drafts', async () => {
  const { code, stdout } = await runCli(['--format', 'json']);
  assert.strictEqual(code, 0);
  const parsed = JSON.parse(stdout);
  assert.strictEqual(parsed.length, 2);
  assert.strictEqual(parsed[0].platform, 'ebay');
  assert.strictEqual(parsed[1].platform, 'amazon');
  assert.ok(parsed[0].title.length <= parsed[0].titleLimit);
  assert.ok(parsed[1].title.length <= parsed[1].titleLimit);
});

test('CLI with --llm-endpoint but no network degrades gracefully', async () => {
  const { code, stdout } = await runCli([
    '--platform',
    'ebay',
    '--llm-endpoint',
    'http://127.0.0.1:1/v1/chat/completions',
    '--llm-timeout',
    '50',
  ]);
  assert.strictEqual(code, 0);
  assert.ok(stdout.includes('=== eBay Listing ==='));
});
