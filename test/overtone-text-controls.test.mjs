import assert from 'node:assert/strict';
import test from 'node:test';
import { loadSource } from './load-source.mjs';
const { generateRuntimeText, textFailureMessage } = await loadSource('../src/overtone/runtime-workflow.ts');

async function capture(extra = {}) {
  let submitted;
  const client = { ai: { text: { async streamTurn(input) {
    submitted = input;
    return { async *[Symbol.asyncIterator]() {
      yield { type: 'delta', text: 'Complete output' };
      yield { type: 'completed', finishReason: 'stop' };
    }, cancel: async () => {} };
  } } } };
  assert.equal(await generateRuntimeText({ client, system: 'Write from the source.', input: 'Source', ...extra }), 'Complete output');
  return submitted;
}

test('writing requests bind explicit text slotId and leave unset generation controls to the Runtime-owned configuration', async () => {
  const submitted = await capture();
  assert.deepEqual(Object.keys(submitted), ['messages', 'selection']);
  assert.deepEqual(submitted.selection, { slotId: 'text' });
});
test('explicit zero temperature and token limits survive the writing adapter unchanged', async () => {
  const submitted = await capture({ temperature: 0, maxTokens: 1024 });
  assert.deepEqual(submitted.selection, { slotId: 'text' });
  assert.equal(submitted.temperature, 0);
  assert.equal(submitted.maxTokens, 1024);
});

test('an unconfirmed provider result asks the writer to check charges before a new request', async () => {
  const client = { ai: { text: { async streamTurn() {
    return { async *[Symbol.asyncIterator]() {
      yield { type: 'delta', text: 'Unfinished lyrics' };
      yield { type: 'failed', reasonCode: 'ai-provider-timeout', actionHint: 'confirm_outcome_and_charges_before_new_request' };
    }, cancel: async () => {} };
  } } } };
  await assert.rejects(generateRuntimeText({ client, input: 'A garden', system: 'Write a verse' }), error => {
    assert.equal(textFailureMessage(error, key => key), 'Overtone.text.outcomeUnknown');
    return true;
  });
  assert.equal(textFailureMessage(new DOMException('Deadline', 'TimeoutError'), key => key), 'Overtone.text.timeout');
});
