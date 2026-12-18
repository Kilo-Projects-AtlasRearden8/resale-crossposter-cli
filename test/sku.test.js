import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSku, REQUIRED_FIELDS } from '../src/sku.js';

test('loadSku parses a valid SKU record', () => {
  const text = JSON.stringify({
    sku: 'CAM-CANON-M50-001',
    brand: 'Canon',
    model: 'EOS M50',
    title: 'Canon EOS M50 Mirrorless Camera',
    condition: 'Used - Like New',
    features: ['24.1 MP APS-C CMOS sensor'],
  });
  const sku = loadSku(text);
  assert.strictEqual(sku.sku, 'CAM-CANON-M50-001');
  assert.strictEqual(sku.brand, 'Canon');
  assert.strictEqual(sku.model, 'EOS M50');
  assert.strictEqual(sku.condition, 'Used - Like New');
  assert.deepStrictEqual(sku.features, ['24.1 MP APS-C CMOS sensor']);
  assert.strictEqual(sku.quantity, 1);
});

test('loadSku applies defaults for optional fields', () => {
  const text = JSON.stringify({
    sku: 'SKU-1',
    brand: 'Brand',
    model: 'Model',
    title: 'Title',
    condition: 'New',
  });
  const sku = loadSku(text);
  assert.strictEqual(sku.description, '');
  assert.deepStrictEqual(sku.features, []);
  assert.deepStrictEqual(sku.specifics, {});
  assert.strictEqual(sku.quantity, 1);
});

test('loadSku throws on invalid JSON', () => {
  assert.throws(() => loadSku('{not json'), /Invalid SKU record JSON/);
});

test('loadSku throws on missing required fields', () => {
  const text = JSON.stringify({ sku: 'SKU-1', brand: 'Brand' });
  assert.throws(() => loadSku(text), /missing required fields/);
});

test('REQUIRED_FIELDS lists the required fields', () => {
  assert.deepStrictEqual(REQUIRED_FIELDS, ['sku', 'brand', 'model', 'title', 'condition']);
});
