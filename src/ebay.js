// eBay listing drafting.
//
// eBay title limit: 80 characters. Titles perform best when they are dense
// with brand, model, condition, and the most important specifics, without
// exceeding the character cap.

const EBAY_TITLE_MAX = 80;

function fitTitle(parts, max) {
  let title = '';
  for (const part of parts) {
    const candidate = title ? `${title} ${part}` : part;
    if (candidate.length > max) break;
    title = candidate;
  }
  return title;
}

export function draftEbayTitle(sku) {
  const parts = [sku.brand, sku.model, sku.condition, ...sku.features];
  return fitTitle(parts, EBAY_TITLE_MAX);
}

export function draftEbayDescription(sku) {
  const lines = [];
  if (sku.description) lines.push(sku.description);
  if (sku.features.length > 0) {
    lines.push('');
    lines.push('Key features:');
    for (const feature of sku.features) lines.push(`- ${feature}`);
  }
  if (sku.conditionNotes) {
    lines.push('');
    lines.push('Condition notes:');
    lines.push(sku.conditionNotes);
  }
  return lines.join('\n');
}

export function draftEbaySpecifics(sku) {
  const specifics = { Brand: sku.brand, ...sku.specifics };
  return specifics;
}

export function draftEbayListing(sku) {
  return {
    sku: sku.sku,
    platform: 'ebay',
    title: draftEbayTitle(sku),
    titleLimit: EBAY_TITLE_MAX,
    condition: sku.condition,
    description: draftEbayDescription(sku),
    itemSpecifics: draftEbaySpecifics(sku),
  };
}
