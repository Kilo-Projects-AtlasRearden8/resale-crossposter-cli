// Orchestrator: load one SKU record and draft eBay and/or Amazon listings.

import { loadSku } from './sku.js';
import { draftEbayListing } from './ebay.js';
import { draftAmazonListing } from './amazon.js';
import { rewriteWithLlm } from './llm.js';
import { formatText, formatJson } from './format.js';

export { loadSku, formatText, formatJson };

export function platformsFrom(value) {
  const requested = (value || 'both').toLowerCase();
  const valid = ['ebay', 'amazon', 'both'];
  if (!valid.includes(requested)) {
    throw new Error(`Invalid platform "${value}". Use: ${valid.join(', ')}`);
  }
  return requested === 'both' ? ['ebay', 'amazon'] : [requested];
}

export async function draftListings(skuPath, options = {}) {
  const fs = await import('node:fs');
  const text = fs.readFileSync(skuPath, 'utf8');
  const sku = loadSku(text);

  const platforms = platformsFrom(options.platform);
  const drafts = [];
  for (const platform of platforms) {
    const base = platform === 'ebay' ? draftEbayListing(sku) : draftAmazonListing(sku);
    let draft = base;
    let llm = { usedLlm: false, error: null };
    if (options.llmEndpoint) {
      llm = await rewriteWithLlm(draft, platform, {
        endpoint: options.llmEndpoint,
        model: options.llmModel || 'local-model',
        timeoutMs: options.llmTimeoutMs,
      });
      if (llm.usedLlm) draft = llm.draft;
    }
    drafts.push({ ...draft, llm });
  }

  return { sku, drafts };
}

export function render(result, options = {}) {
  const format = options.format || 'text';
  if (format === 'json') return formatJson(result.drafts);
  return formatText(result.drafts);
}
