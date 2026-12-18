import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSku } from '../src/sku.js';
import { draftEbayListing } from '../src/ebay.js';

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

test('draftEbayListing returns an eBay draft', () => {
  const listing = draftEbayListing(sku);
  assert.strictEqual(listing.platform, 'ebay');
  assert.strictEqual(listing.sku, 'CAM-CANON-M50-001');
  assert.strictEqual(listing.condition, 'Used - Like New');
});

test('eBay title is within the 80 character limit', () => {
  const listing = draftEbayListing(sku);
  assert.ok(listing.title.length <= listing.titleLimit, `title too long: ${listing.title.length}`);
  assert.strictEqual(listing.titleLimit, 80);
  assert.ok(listing.title.includes('Canon'), 'title should include brand');
  assert.ok(listing.title.includes('EOS M50'), 'title should include model');
});

test('eBay description includes description, features, and condition notes', () => {
  const listing = draftEbayListing(sku);
  assert.ok(listing.description.includes('Canon EOS M50 mirrorless camera'));
  assert.ok(listing.description.includes('Dual Pixel autofocus'));
  assert.ok(listing.description.includes('Includes box, battery, and strap.'));
});

test('eBay item specifics include brand and the recorded specifics', () => {
  const listing = draftEbayListing(sku);
  assert.strictEqual(listing.itemSpecifics.Brand, 'Canon');
  assert.strictEqual(listing.itemSpecifics['Optical Zoom'], '3x');
  assert.strictEqual(listing.itemSpecifics['Wi-Fi'], 'Yes');
});

test('eBay title never exceeds 80 characters even with many long features', () => {
  const longSku = loadSku(JSON.stringify({
    sku: 'X-1',
    brand: 'SuperLongBrandNameIndeed',
    model: 'SuperLongModelNameIndeed',
    title: 'T',
    condition: 'New',
    features: ['a very long feature description that goes on and on and on', 'another long feature'],
  }));
  const listing = draftEbayListing(longSku);
  assert.ok(listing.title.length <= 80);
});
