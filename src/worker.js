// AEVORA AI backend — Cloudflare Worker.
// Requires an AI binding named AI in the Cloudflare Worker configuration.
// This file is not active until the deployment is configured to use it.
const MODEL = '@cf/meta/llama-3.1-8b-instruct';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/chat') {
      return new Response('Not found', { status: 404 });
    }
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
    }
    if (!env.AI) {
      return Response.json({ error: 'AI binding is not configured' }, { status: 503 });
    }
    const type = request.headers.get('content-type') || '';
    if (!type.toLowerCase().includes('application/json')) {
      return Response.json({ error: 'JSON required' }, { status: 415 });
    }
    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: 'Invalid JSON' }, { status: 400 });
    }
    const message = body?.message;
    if (typeof message !== 'string' || !message.trim() || message.length > 2000) {
      return Response.json({ error: 'Message must be between 1 and 2000 characters' }, { status: 400 });
    }
    try {
      const result = await env.AI.run(MODEL, {
        messages: [
          { role: 'system', content: 'You are AEVORA, a thoughtful, respectful AI assistant. Be accurate, clear, and candid about uncertainty. You may disagree respectfully. Do not claim to remember information that has not been stored.' },
          { role: 'user', content: message.trim() }
        ],
        max_tokens: 512
      });
      return Response.json({ reply: result.response || '' }, {
        headers: { 'Cache-Control': 'no-store' }
      });
    } catch {
      return Response.json({ error: 'AI request failed. Please try again.' }, { status: 502 });
    }
  }
};
