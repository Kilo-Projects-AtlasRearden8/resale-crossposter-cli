// Amazon listing drafting.
//
// Amazon title limit: 200 characters. Titles perform best when they lead
// with the brand and model, then add the most important attributes, without
// exceeding the character cap.

const AMAZON_TITLE_MAX = 200;

function fitTitle(parts, max) {
  let title = '';
  for (const part of parts) {
    const candidate = title ? `${title} ${part}` : part;
    if (candidate.length > max) break;
    title = candidate;
  }
  return title;
}

export function draftAmazonTitle(sku) {
  const parts = [sku.brand, sku.model, sku.condition, ...sku.features];
  return fitTitle(parts, AMAZON_TITLE_MAX);
}

export function draftAmazonDescription(sku) {
  const lines = [];
  if (sku.description) lines.push(sku.description);
  if (sku.features.length > 0) {
    lines.push('');
    lines.push('Product features:');
    for (const feature of sku.features) lines.push(`- ${feature}`);
  }
  if (sku.conditionNotes) {
    lines.push('');
    lines.push('Condition notes:');
    lines.push(sku.conditionNotes);
  }
  return lines.join('\n');
}

export function draftAmazonSpecifics(sku) {
  const specifics = { Brand: sku.brand, ...sku.specifics };
  return specifics;
}

export function draftAmazonListing(sku) {
  return {
    sku: sku.sku,
    platform: 'amazon',
    title: draftAmazonTitle(sku),
    titleLimit: AMAZON_TITLE_MAX,
    condition: sku.condition,
    description: draftAmazonDescription(sku),
    itemSpecifics: draftAmazonSpecifics(sku),
  };
}
