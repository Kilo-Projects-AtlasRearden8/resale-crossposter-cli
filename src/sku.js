// SKU record loading and validation.
//
// A SKU record is a single JSON file describing one item to be listed. It is
// the single source of truth from which eBay and Amazon listing drafts are
// generated, so a reseller writes the details once and reuses them everywhere.

const REQUIRED_FIELDS = ['sku', 'brand', 'model', 'title', 'condition'];

export { REQUIRED_FIELDS };

export function loadSku(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new Error(`Invalid SKU record JSON: ${error.message}`);
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('SKU record must be a JSON object');
  }

  const missing = REQUIRED_FIELDS.filter(
    (field) => parsed[field] === undefined || parsed[field] === null || parsed[field] === ''
  );
  if (missing.length > 0) {
    throw new Error(`SKU record missing required fields: ${missing.join(', ')}`);
  }

  return {
    sku: String(parsed.sku),
    brand: String(parsed.brand),
    model: String(parsed.model),
    title: String(parsed.title),
    condition: String(parsed.condition),
    conditionNotes: parsed.conditionNotes ? String(parsed.conditionNotes) : '',
    description: parsed.description ? String(parsed.description) : '',
    features: Array.isArray(parsed.features) ? parsed.features.map(String) : [],
    specifics: parsed.specifics && typeof parsed.specifics === 'object' ? parsed.specifics : {},
    price: parsed.price !== undefined ? String(parsed.price) : '',
    quantity: parsed.quantity !== undefined ? Number(parsed.quantity) : 1,
  };
}
