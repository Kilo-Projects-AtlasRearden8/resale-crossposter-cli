import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rewriteWithLlm, buildLlmPrompt } from '../src/llm.js';

const draft = {
  title: 'Canon EOS M50 Used',
  titleLimit: 80,
  description: 'Canon camera.',
  itemSpecifics: { Brand: 'Canon' },
};

test('buildLlmPrompt includes title, description, and specifics', () => {
  const prompt = buildLlmPrompt(draft, 'ebay');
  assert.ok(prompt.includes('Canon EOS M50 Used'));
  assert.ok(prompt.includes('Canon camera.'));
  assert.ok(prompt.includes('Brand: Canon'));
  assert.ok(prompt.includes('80'));
});

test('rewriteWithLlm returns the original draft when no endpoint is given', async () => {
  const result = await rewriteWithLlm(draft, 'ebay', { endpoint: null });
  assert.strictEqual(result.usedLlm, false);
  assert.strictEqual(result.error, null);
  assert.strictEqual(result.draft, draft);
});

test('rewriteWithLlm returns the original draft when endpoint is empty string', async () => {
  const result = await rewriteWithLlm(draft, 'ebay', { endpoint: '' });
  assert.strictEqual(result.usedLlm, false);
});

test('rewriteWithLlm applies rewritten title and description from a stubbed endpoint', async () => {
  const originalFetch = globalThis.fetch;
  let receivedBody = null;
  globalThis.fetch = async (url, options) => {
    receivedBody = options.body;
    return new Response(JSON.stringify({
      choices: [{ message: { content: 'TITLE: Canon EOS M50 Rewritten\nDESCRIPTION: Rewritten description here.\n' } }],
    }), { status: 200 });
  };
  try {
    const result = await rewriteWithLlm(draft, 'ebay', {
      endpoint: 'http://localhost:1234/v1/chat/completions',
      model: 'test-model',
    });
    assert.strictEqual(result.usedLlm, true);
    assert.strictEqual(result.error, null);
    assert.strictEqual(result.draft.title, 'Canon EOS M50 Rewritten');
    assert.strictEqual(result.draft.description, 'Rewritten description here.');
    assert.ok(JSON.parse(receivedBody).model === 'test-model');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('rewriteWithLlm degrades gracefully when the endpoint returns an error', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('not ok', { status: 500, statusText: 'Server Error' });
  try {
    const result = await rewriteWithLlm(draft, 'ebay', {
      endpoint: 'http://localhost:1234/v1/chat/completions',
    });
    assert.strictEqual(result.usedLlm, false);
    assert.ok(result.error.includes('500'));
    assert.strictEqual(result.draft, draft);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('rewriteWithLlm degrades gracefully when the request times out', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    const err = new Error('The operation was aborted');
    err.name = 'AbortError';
    throw err;
  };
  try {
    const result = await rewriteWithLlm(draft, 'ebay', {
      endpoint: 'http://localhost:1234/v1/chat/completions',
      timeoutMs: 50,
    });
    assert.strictEqual(result.usedLlm, false);
    assert.ok(result.error.includes('timed out'));
    assert.strictEqual(result.draft, draft);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
