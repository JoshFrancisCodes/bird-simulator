// Every call to Claude goes through here, so every call is counted against the daily and monthly limits.
import Anthropic from '@anthropic-ai/sdk';

// Dollars for a million tokens: read, write, read from the cache, put in the cache. Newest prices: https://claude.com/pricing
const PRICES = { 'claude-haiku-5-5': [.1, .5, .01, .125], 'claude-sonnet-5-6': [2, 10, .1, 2.5], 'claude-opus-5-6': [4, 20, .2, 5], 'claude-opus-4-8': [5, 25, .5, 6.25], 'claude-sonnet-5': [2, 10, .2, 2.5] };
const DEAR = [10, 50, 1, 12.5]; // a model that is not on the list is counted as an expensive one
export const costOf = (model, u = {}) => { const p = PRICES[model] || DEAR; return ((u.input_tokens || 0) * p[0] + (u.output_tokens || 0) * p[1] + (u.cache_read_input_tokens || 0) * p[2] + (u.cache_creation_input_tokens || 0) * p[3]) / 1e6; };

export class Sorry extends Error {} // Claude answered, but there is nothing to use

export function makeClaude(env, onCost) {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 2, timeout: 10 * 60e3, ...(env.ANTHROPIC_BASE_URL ? { baseURL: env.ANTHROPIC_BASE_URL } : {}) });
  // Asks for one JSON answer in the given shape. `kind` is only for the bookkeeping.
  return async function ask({ kind, model, system, messages, schema, effort = 'low', max = 4000, long = false }) {
    const haiku = model.includes('haiku');
    const body = { model, max_tokens: max, system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }], messages, output_config: { effort, format: { type: 'json_schema', schema } },
      // If the safety check of the newest models turns something down by mistake, another Claude model gets to answer. Haiku has no such thing.
      ...(haiku ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }) };
    const api = haiku ? client.messages : client.beta.messages;
    const res = long ? await api.stream(body).finalMessage() : await api.create(body);
    onCost(kind, costOf(res.model, res.usage), res.usage);
    if (res.stop_reason !== 'end_turn') throw new Sorry(res.stop_reason || 'no answer');
    const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('');
    try { return JSON.parse(text); } catch { throw new Sorry('not JSON'); }
  };
}
export const shape = props => ({ type: 'object', additionalProperties: false, required: Object.keys(props), properties: props });
export const str = description => ({ type: 'string', description }), bool = description => ({ type: 'boolean', description }), int = description => ({ type: 'integer', description }), oneOf = (list, description) => ({ type: 'string', enum: list, description });
