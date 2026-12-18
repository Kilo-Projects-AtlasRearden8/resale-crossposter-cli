// Output formatting for listing drafts, in plain text or JSON.

function formatSpecifics(specifics) {
  if (!specifics || Object.keys(specifics).length === 0) return '(none)';
  return Object.entries(specifics)
    .map(([key, value]) => `  - ${key}: ${value}`)
    .join('\n');
}

export function formatText(drafts) {
  const blocks = [];
  for (const draft of drafts) {
    const label = draft.platform === 'ebay' ? 'eBay Listing' : 'Amazon Listing';
    const lines = [
      `=== ${label} ===`,
      `SKU: ${draft.sku}`,
      `Title (${draft.title.length}/${draft.titleLimit} chars): ${draft.title}`,
      `Condition: ${draft.condition}`,
      '',
      'Description:',
      draft.description || '(none)',
      '',
      'Item Specifics:',
      formatSpecifics(draft.itemSpecifics),
    ];
    blocks.push(lines.join('\n'));
  }
  return blocks.join('\n\n') + '\n';
}

export function formatJson(drafts) {
  return JSON.stringify(drafts, null, 2) + '\n';
}
