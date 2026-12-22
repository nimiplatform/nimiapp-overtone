import assert from 'node:assert/strict';
import test from 'node:test';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { loadSource } from './load-source.mjs';

const dom = new JSDOM('<div id="root"></div>', { pretendToBeVisual: true });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { useReadiness } = await loadSource('../src/overtone/use-readiness.ts');
const { probeReadiness, scoreGenerationHint } = await loadSource('../src/overtone/readiness.ts');
function Readiness({ client, signal, publish, reloadKey = 0 }) {
  useReadiness(client, signal, publish, reloadKey);
  return null;
}
const deferred = () => { let resolve, reject; const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; }); return { promise, resolve, reject }; };
const DECLARED_SLOTS = ['text', 'music', 'transcribe', 'voice-convert', 'separate'];
const ready = { effectiveSelections: [{ capabilityContract: 'text.generate', state: 'ready' }] };
let root;
test.beforeEach(() => { root = createRoot(document.getElementById('root')); });
test.afterEach(async () => { await act(async () => root.unmount()); });
test.after(() => dom.window.close());
const render = props => act(async () => root.render(React.createElement(Readiness, props)));

test('probeReadiness queries all five declared non-main slots via aiConfig.get({ slotId })', async () => {
  const seenSlotIds = [];
  const bySlot = {
    text: [{ capabilityContract: 'text.generate', state: 'ready' }],
    music: [{ capabilityContract: 'music.generate', state: 'ready' }],
    transcribe: [{ capabilityContract: 'music.transcribe', state: 'ready' }],
    'voice-convert': [{ capabilityContract: 'audio.voice.convert', state: 'ready' }],
    separate: [{ capabilityContract: 'audio.separate', state: 'ready' }],
  };
  const snapshot = await probeReadiness({
    aiConfig: {
      async get(query) {
        assert.ok(query && typeof query.slotId === 'string', 'slotId must be explicitly provided');
        assert.notEqual(query.slotId, 'main', 'must not default to main slot');
        seenSlotIds.push(query.slotId);
        return { effectiveSelections: bySlot[query.slotId] ?? [] };
      },
    },
  }, new AbortController().signal);
  assert.deepEqual(seenSlotIds, DECLARED_SLOTS);
  assert.equal(snapshot.runtimeStatus, 'ready');
  assert.equal(snapshot.textCapabilityAvailable, true);
  assert.equal(snapshot.musicCapabilityAvailable, true);
  assert.equal(snapshot.musicTranscriptionAvailable, true);
  assert.equal(snapshot.voiceConvertAvailable, true);
  assert.equal(snapshot.audioSeparateAvailable, true);
});

test('score guidance follows music readiness, accepted formats and size limits', () => {
  const abc = { format: 'abc', asset: { sizeBytes: 512 } };
  const midi = { ...abc, format: 'midi' };
  const music = { scoreMode: 'optional', scoreFormats: ['abc'] };
  const readiness = {
    runtimeStatus: 'ready', musicCapabilityAvailable: false,
    musicCapabilityProfile: { detail: { oneofKind: 'music', music }, inputRoles: [] },
  };
  assert.equal(scoreGenerationHint(readiness, abc), 'Overtone.setup.music');
  readiness.musicCapabilityAvailable = true;
  assert.equal(scoreGenerationHint(readiness, abc), null);
  assert.equal(scoreGenerationHint(readiness, midi), 'Overtone.score.convertToAbc');
  music.scoreFormats = ['midi'];
  assert.equal(scoreGenerationHint(readiness, abc), 'Overtone.score.convertToMidi');
  music.maxScoreBytes = 511;
  assert.equal(scoreGenerationHint(readiness, midi), 'Overtone.score.modelSizeLimit');
  music.scoreMode = 'unsupported';
  assert.equal(scoreGenerationHint(readiness, midi), 'Overtone.score.configurationNeeded');
});

test('a failed optional tool leaves composition available and can be checked again', async () => {
  let unavailable = true;
  const client = { aiConfig: { async get({ slotId }) {
    if (slotId === 'text') return ready;
    if (slotId === 'separate') {
      if (unavailable) throw new Error('separation unavailable');
      return { effectiveSelections: [{ capabilityContract: 'audio.separate', state: 'ready' }] };
    }
    return { effectiveSelections: [] };
  } } };
  const { signal } = new AbortController();
  const partial = await probeReadiness(client, signal);
  assert.equal(partial.runtimeStatus, 'ready');
  assert.equal(partial.textCapabilityAvailable, true);
  assert.equal(partial.musicCapabilityAvailable, false);
  assert.equal(partial.audioSeparateAvailable, false);
  unavailable = false;
  assert.equal((await probeReadiness(client, signal)).audioSeparateAvailable, true);
});

test('disconnect drops pending readiness without publishing an abort error or refreshing a closed scope', async () => {
  const controller = new AbortController();
  const pending = deferred();
  const snapshots = [];
  let calls = 0;
  const props = { client: { aiConfig: { get() { calls++; return pending.promise; } } }, signal: controller.signal, publish: value => snapshots.push(value) };
  await render(props);
  assert.equal(calls, DECLARED_SLOTS.length);
  await act(async () => { controller.abort(); pending.resolve(ready); });
  await act(async () => { window.dispatchEvent(new dom.window.Event('focus')); document.dispatchEvent(new dom.window.Event('visibilitychange')); });
  await render({ ...props, reloadKey: 1 });
  assert.equal(calls, DECLARED_SLOTS.length);
  assert.deepEqual(snapshots, []);
});

test('replacement scope keeps its own readiness and discards a late old failure', async () => {
  const pending = deferred();
  const snapshots = [];
  const publish = value => snapshots.push(value);
  await render({ client: { aiConfig: { get: () => pending.promise } }, signal: new AbortController().signal, publish });
  await render({ client: { aiConfig: { get: async (query) => (query?.slotId === 'text' ? ready : { effectiveSelections: [] }) } }, signal: new AbortController().signal, publish });
  await act(async () => pending.reject(new Error('old connection failed')));
  assert.equal(snapshots.length, 1);
  assert.equal(snapshots[0].runtimeStatus, 'ready');
  assert.equal(snapshots[0].textCapabilityAvailable, true);
});

test('active-scope failures remain visible and explicit retry can refresh them', async () => {
  let fail = true;
  let calls = 0;
  const snapshots = [];
  const props = { client: { aiConfig: { async get(query) { calls++; if (fail) throw new Error('current connection failed'); return query?.slotId === 'text' ? ready : { effectiveSelections: [] }; } } }, signal: new AbortController().signal, publish: value => snapshots.push(value) };
  await render(props);
  assert.equal(snapshots[0].runtimeStatus, 'unavailable');
  assert.equal(snapshots[0].runtimeErrorMessage, 'current connection failed');
  fail = false;
  await render({ ...props, reloadKey: 1 });
  assert.equal(calls, DECLARED_SLOTS.length * 2);
  assert.equal(snapshots[1].runtimeStatus, 'ready');
});

test('mobile retains edits only on a verified return to the same account, PC and source', async () => {
  const { workspaceView } = await loadSource('../src/shell/auth/workspace-view.ts');
  const identity = { status: 'signed-in', viewKey: 'account-a' };
  const connected = (bindingId, sourceRevision, connection) => {
    const scope = { viewKey: connection, client: { primary: { bindingId }, sourceRevision } };
    return { identity, revoked: false, runtime: { status: 'connected', scope }, view: { viewKey: connection, scope } };
  };
  const original = workspaceView('mobile', connected('desk-a', 8, 'connection-1'));
  const parked = workspaceView('mobile', { identity, revoked: false, view: null, runtime: { status: 'disconnected' } }, original);
  assert.equal(parked.viewKey, original.viewKey);
  const next = connected('desk-a', 8, 'connection-2');
  const resumed = workspaceView('mobile', next, parked);
  assert.equal(resumed.viewKey, original.viewKey);
  assert.equal(resumed.scope, next.runtime.scope);
  for (const changed of [connected('desk-b', 8, 'connection-3'), connected('desk-a', 9, 'connection-4'),
    connected(undefined, undefined, 'connection-5'), { ...next, identity: { ...identity, viewKey: 'account-b' } }]) {
    assert.notEqual(workspaceView('mobile', changed, parked).viewKey, original.viewKey);
  }
  assert.equal(workspaceView('mobile', { ...next, revoked: true, view: null, pendingRevocation: true }, parked), undefined);
  assert.equal(workspaceView('mobile', { ...next, identity: { status: 'signed-out' } }, parked), undefined);
  assert.equal(workspaceView('mobile', { identity, revoked: false, view: null, runtime: { status: 'disconnected', reason: 'manual-disconnect' } }, original), undefined);
  assert.equal(workspaceView('mobile', { identity: { status: 'signed-out' }, runtime: { status: 'disconnected', reason: 'signed-out' } }, original), undefined);
});

test('web and desktop clear private views on manual disconnect or cross-account switch while keeping transient web drafts', async () => {
  const { workspaceView } = await loadSource('../src/shell/auth/workspace-view.ts');
  const accountA = { status: 'signed-in', viewKey: 'identity-1', user: { displayName: 'Alice', accountId: 'acct-a' } };
  const accountB = { status: 'signed-in', viewKey: 'identity-1', user: { displayName: 'Bob', accountId: 'acct-b' } };
  const scopeA = { viewKey: 'scope-1', client: {} };
  const scopeB = { viewKey: 'scope-1', client: {} };
  const webA = workspaceView('web', {
    identity: accountA,
    runtime: { status: 'connected', scope: scopeA },
    revoked: false, view: { viewKey: 'admitted', scope: scopeA },
  });
  assert.ok(webA);
  // Transient disconnect with matching webView retains the active draft.
  const webTransient = workspaceView('web', {
    identity: accountA,
    runtime: { status: 'recovering' },
    revoked: false, view: { viewKey: 'admitted', scope: null },
  }, webA);
  assert.equal(webTransient, webA);
  // Explicit manual disconnect clears private view even if a stale webView lingers.
  assert.equal(workspaceView('web', {
    identity: accountA,
    runtime: { status: 'disconnected', reason: 'manual-disconnect' },
    revoked: false, view: { viewKey: 'admitted', scope: null },
  }, webA), undefined);
  // Cross-account switch produces a distinct viewKey even with identical webView/scope viewKeys.
  const webB = workspaceView('web', {
    identity: accountB,
    runtime: { status: 'connected', scope: scopeB },
    revoked: false, view: { viewKey: 'admitted', scope: scopeB },
  }, webA);
  assert.ok(webB);
  assert.notEqual(webB.viewKey, webA.viewKey);
  const deskA = workspaceView('desktop', { identity: accountA, runtime: { status: 'connected', scope: scopeA }, revoked: false, view: { viewKey: scopeA.viewKey, scope: scopeA } });
  const deskB = workspaceView('desktop', { identity: accountB, runtime: { status: 'connected', scope: scopeB }, revoked: false, view: { viewKey: scopeB.viewKey, scope: scopeB } }, deskA);
  assert.notEqual(deskB.viewKey, deskA.viewKey);
});
