# STATUS

## What was built

`resale-crossposter-cli` — a small, local-first command-line tool that drafts
eBay and Amazon listing text (title, description, item specifics) from one SKU
record, with optional LLM rewriting through a configurable endpoint.

Files:
- `bin/resale-crossposter` — CLI entry point (executable)
- `src/sku.js` — SKU record loading and validation
- `src/ebay.js` — eBay listing drafting (80-char title limit)
- `src/amazon.js` — Amazon listing drafting (200-char title limit)
- `src/llm.js` — optional LLM rewriting via configurable endpoint; degrades gracefully
- `src/format.js` — plain text and JSON output formatting
- `src/index.js` — orchestrator
- `test/*.test.js` — 29 tests covering SKU loading, eBay/Amazon formatting, LLM behavior, and CLI invocation
- `test/fixtures/sample-sku.json` — sample SKU record
- `README.md` — usage, SKU format, options, LLM section, tests, license
- `LICENSE` — MIT, Copyright (c) 2026 Asdale Dynamics, LLC
- `idea.md` — product idea record with VERDICT: BUILD

## How to run it

```bash
# Draft both eBay and Amazon listings
node bin/resale-crossposter sku.json

# Draft one platform only
node bin/resale-crossposter sku.json --platform ebay
node bin/resale-crossposter sku.json --platform amazon

# Save to a file
node bin/resale-crossposter sku.json --output ebay.txt --format json

# Optional LLM rewriting (no key bundled)
node bin/resale-crossposter sku.json \
  --llm-endpoint http://localhost:1234/v1/chat/completions \
  --llm-model llama-3

# Run the offline test suite
npm test
```

## Verification results

- `npm test` (node --test): 29 tests, 29 passing, 0 failing. Runs fully offline
  with no dependencies and no network access.
- CLI runs end-to-end against `test/fixtures/sample-sku.json`, exit code 0,
  emitting eBay and Amazon sections with titles within platform character limits
  (80 / 200).
- `--help` exits 0; missing SKU file exits 2.
- No stubs, TODOs, placeholder content, bundled keys, or personal data in files.
- No `.github/workflows` files added.

## Known gaps

- LLM rewriting is best-effort: a rewritten title longer than the platform limit
  falls back to the original draft.
- Item specifics are passed through from the SKU record plus Brand; no platform
  specific validation (e.g., eBay category specifics) is enforced.
- The tool drafts listing text only; it does not publish to eBay or Amazon.
- No native installer or packaging beyond the npm `bin` entry.
