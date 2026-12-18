// Optional LLM rewriting through a configurable endpoint.
//
// Rewriting only happens when a --llm-endpoint is provided. No API keys are
// bundled; an optional key is read from the RESALE_LLM_API_KEY environment
// variable at request time. Network failures degrade gracefully: the original
// draft is returned unchanged so the CLI never depends on an LLM.

const DEFAULT_TIMEOUT_MS = 10000;

export function buildLlmPrompt(draft, platform) {
  return `Rewrite the following ${platform} listing draft for clarity and sales appeal. Keep all facts, condition notes, and item specifics accurate. Preserve the title within ${draft.titleLimit} characters. Return only the rewritten listing, no preamble.

TITLE: ${draft.title}

DESCRIPTION:
${draft.description}

ITEM SPECIFICS:
${Object.entries(draft.itemSpecifics)
  .map(([key, value]) => `- ${key}: ${value}`)
  .join('\n')}`;
}

function buildRequest(endpoint, model, prompt) {
  return {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
    }),
  };
}

export async function rewriteWithLlm(draft, platform, { endpoint, model, timeoutMs = DEFAULT_TIMEOUT_MS, signal }) {
  if (!endpoint) return { draft, usedLlm: false, error: null };

  const headers = { 'Content-Type': 'application/json' };
  const apiKey = process.env.RESALE_LLM_API_KEY;
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  const prompt = buildLlmPrompt(draft, platform);
  const controller = new AbortController();
  const abortTimeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { draft, usedLlm: false, error: `LLM endpoint returned ${response.status}` };
    }

    const data = await response.json();
    const content =
      data.choices?.[0]?.message?.content ||
      data.response ||
      data.text ||
      null;

    if (!content) {
      return { draft, usedLlm: false, error: 'LLM endpoint returned no usable content' };
    }

    const rewritten = parseLlmResponse(content, draft);
    return { draft: rewritten, usedLlm: true, error: null };
  } catch (error) {
    if (error.name === 'AbortError') {
      return { draft, usedLlm: false, error: 'LLM request timed out' };
    }
    return { draft, usedLlm: false, error: `LLM request failed: ${error.message}` };
  } finally {
    clearTimeout(abortTimeout);
  }
}

function parseLlmResponse(content, draft) {
  const titleMatch = content.match(/TITLE:\s*([\s\S]*?)(?=\nDESCRIPTION:|\nITEM SPECIFICS:|$)/i);
  const descMatch = content.match(/DESCRIPTION:\s*([\s\S]*?)(?=\nITEM SPECIFICS:|$)/i);
  const title = titleMatch ? titleMatch[1].trim() : draft.title;
  const description = descMatch ? descMatch[1].trim() : draft.description;
  return { ...draft, title: title.length <= draft.titleLimit ? title : draft.title, description };
}
