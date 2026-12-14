'use strict';
const form = document.querySelector('#assistant-form');
const key = document.querySelector('#api-key');
const context = document.querySelector('#context');
const output = document.querySelector('#output');
const status = document.querySelector('#status');
const generate = document.querySelector('#generate');
const copy = document.querySelector('#copy');
const instructions = {
  meeting: 'Prepare a concise client meeting brief with goals, suggested agenda, thoughtful questions, missing information, and possible next steps.',
  notes: 'Organize these meeting notes into a factual summary, client goals, decisions, open questions, and action items. Do not invent details.',
  plan: 'Draft a financial planning outline with stated goals, relevant considerations, missing information, potential options to investigate, and next steps. Do not invent facts or present assumptions as facts.',
  followup: 'Draft a clear, warm client follow-up based only on the provided details, including agreed next steps and any unresolved questions.'
};
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  status.textContent = '';
  if (!key.value.trim()) { status.textContent = 'Add your OpenAI API key above to generate a draft.'; key.closest('details').open = true; key.focus(); return; }
  generate.disabled = true;
  status.textContent = 'Creating your draft…';
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key.value.trim()}` },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [
        { role: 'system', content: 'You assist a financial advisor with drafts. Be accurate, clearly identify missing information and uncertainties, do not fabricate facts, and do not claim to have performed actions or accessed accounts. The advisor must review all output.' },
        { role: 'user', content: `${instructions[document.querySelector('#task').value]}\n\nClient context and notes:\n${context.value.trim()}` }
      ] })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || `Request failed (${response.status}).`);
    const draft = data.choices?.[0]?.message?.content;
    if (!draft) throw new Error('The response did not contain a draft. Please try again.');
    output.textContent = draft;
    copy.disabled = false;
    status.textContent = 'Draft ready for your review.';
  } catch (error) { status.textContent = `Could not create a draft. ${error.message}`; }
  finally { generate.disabled = false; }
});
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(output.textContent); status.textContent = 'Draft copied.'; }
  catch { status.textContent = 'Copy failed. Select the draft text and copy it manually.'; }
});
document.querySelector('#clear').addEventListener('click', () => { context.value = ''; output.textContent = 'Your draft will appear here.'; copy.disabled = true; status.textContent = ''; });
