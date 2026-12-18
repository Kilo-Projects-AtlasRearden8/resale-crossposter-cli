import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSku } from '../src/sku.js';
import { draftAmazonListing } from '../src/amazon.js';

const sku = loadSku(JSON.stringify({
  sku: 'CAM-CANON-M50-001',
  brand: 'Canon',
  model: 'EOS M50',
  title: 'Canon EOS M50 Mirrorless Camera',
  condition: 'Used - Like New',
  conditionNotes: 'Includes box, battery, and strap.',
  description: 'Canon EOS M50 mirrorless camera with 15-45mm lens.',
  features: ['24.1 MP APS-C CMOS sensor', 'Dual Pixel autofocus', '4K video recording'],
  specifics: { 'Optical Zoom': '3x', 'Wi-Fi': 'Yes' },
}));

test('draftAmazonListing returns an Amazon draft', () => {
  const listing = draftAmazonListing(sku);
  assert.strictEqual(listing.platform, 'amazon');
  assert.strictEqual(listing.sku, 'CAM-CANON-M50-001');
  assert.strictEqual(listing.condition, 'Used - Like New');
});

test('Amazon title is within the 200 character limit', () => {
  const listing = draftAmazonListing(sku);
  assert.ok(listing.title.length <= listing.titleLimit, `title too long: ${listing.title.length}`);
  assert.strictEqual(listing.titleLimit, 200);
  assert.ok(listing.title.startsWith('Canon'), 'Amazon title should lead with brand');
});

test('Amazon description includes description, features, and condition notes', () => {
  const listing = draftAmazonListing(sku);
  assert.ok(listing.description.includes('Canon EOS M50 mirrorless camera'));
  assert.ok(listing.description.includes('4K video recording'));
  assert.ok(listing.description.includes('Includes box, battery, and strap.'));
});

test('Amazon item specifics include brand and the recorded specifics', () => {
  const listing = draftAmazonListing(sku);
  assert.strictEqual(listing.itemSpecifics.Brand, 'Canon');
  assert.strictEqual(listing.itemSpecifics['Optical Zoom'], '3x');
});

test('Amazon title never exceeds 200 characters with many features', () => {
  const longSku = loadSku(JSON.stringify({
    sku: 'X-1',
    brand: 'Brand',
    model: 'Model',
    title: 'T',
    condition: 'New',
    features: Array.from({ length: 30 }, (_, i) => `feature number ${i} with some words`),
  }));
  const listing = draftAmazonListing(longSku);
  assert.ok(listing.title.length <= 200);
});
