# resale-crossposter-cli

A small, local-first command-line tool that drafts eBay and Amazon listing text
(title, description, and item specifics) from one SKU record. Write your item
details once, then draft platform-specific listing text for each marketplace.
Optional LLM rewriting is available through a configurable endpoint. No API
keys are bundled.

Published by **Asdale Dynamics, LLC** — beginner-friendly AI education, books,
and practical tools. Credit: Asdale Dynamics, LLC.

## Usage

Make the CLI executable and run it against a SKU record JSON file:

```bash
# Draft both eBay and Amazon listings (default)
node bin/resale-crossposter sku.json

# Draft only the eBay listing
node bin/resale-crossposter sku.json --platform ebay

# Draft only the Amazon listing
node bin/resale-crossposter sku.json --platform amazon

# Write the draft to a file instead of printing it
node bin/resale-crossposter sku.json --output ebay.txt

# Request JSON output
node bin/resale-crossposter sku.json --format json

# Optional LLM rewriting through a configurable endpoint (no key bundled)
node bin/resale-crossposter sku.json \
  --llm-endpoint http://localhost:1234/v1/chat/completions \
  --llm-model llama-3
```

## SKU record format

The CLI reads a single JSON file describing one item. Required fields are
`sku`, `brand`, `model`, `title`, and `condition`.

```json
{
  "sku": "CAM-CANON-M50-001",
  "brand": "Canon",
  "model": "EOS M50",
  "title": "Canon EOS M50 Mirrorless Camera",
  "condition": "Used - Like New",
  "conditionNotes": "Includes box, battery, and strap. Light signs of use.",
  "description": "Canon EOS M50 mirrorless camera with 15-45mm lens.",
  "features": [
    "24.1 MP APS-C CMOS sensor",
    "Dual Pixel autofocus",
    "4K video recording"
  ],
  "specifics": {
    "Optical Zoom": "3x",
    "Screen Size": "3.0 in",
    "Wi-Fi": "Yes"
  },
  "price": "599.00",
  "quantity": 1
}
```

A sample record is included at `test/fixtures/sample-sku.json`.

## Options

| Option | Description |
|--------|-------------|
| `<sku-file>` | Path to the SKU record JSON (required) |
| `--platform ebay\|amazon\|both` | Platform(s) to draft (default: both) |
| `--output FILE` | Write output to FILE instead of stdout |
| `--format text\|json` | Output format (default: text) |
| `--llm-endpoint URL` | Optional LLM rewrite endpoint (OpenAI-compatible) |
| `--llm-model NAME` | LLM model name (default: local-model) |
| `--llm-timeout MS` | LLM request timeout in ms (default: 10000) |
| `--help` | Show help |

## Optional LLM rewriting

When `--llm-endpoint` is provided, each draft is sent to the endpoint for
rewriting before being printed. The original draft is kept unchanged if the
endpoint is unreachable, returns an error, or times out, so the CLI never
depends on an LLM.

No API keys are bundled. If you want to send one, provide it through the
`RESALE_LLM_API_KEY` environment variable:

```bash
RESALE_LLM_API_KEY=your-key node bin/resale-crossposter sku.json \
  --llm-endpoint http://localhost:1234/v1/chat/completions
```

## Tests

Run the offline test suite with no network and no dependencies:

```bash
npm test
```

## License

MIT License. Copyright (c) 2026 Asdale Dynamics, LLC.

## About

Built by Asdale Dynamics, LLC, a registered Indiana LLC (formed October 2026)
founded by Dylan Asdale, registered nurse turned AI author. The LLC publishes
beginner-friendly AI education, books and guides, and practical open-source
tools. Learn more at dylanasdale.github.io and in The Massive AI Manual.
