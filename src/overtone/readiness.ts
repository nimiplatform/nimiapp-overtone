// Readiness is derived only from the protected Local App session and portable
// App AIConfig.

import type { NimiAppRuntimeClient } from '@nimiplatform/sdk';
import type { NimiAIConfigEffectiveSelection, NimiCapabilityProfile } from '@nimiplatform/sdk/ai';
import type { ReadinessSnapshot, ScoreDocument } from './types.js';

export const OVERTONE_AI_SLOTS = {
  text: 'text',
  music: 'music',
  transcribe: 'transcribe',
  voiceConvert: 'voice-convert',
  separate: 'separate',
} as const;

export type OvertoneAISlotId = (typeof OVERTONE_AI_SLOTS)[keyof typeof OVERTONE_AI_SLOTS];

export function effectiveCapabilityProfile(
  selection: NimiAIConfigEffectiveSelection | undefined,
): NimiCapabilityProfile | undefined {
  if (!selection) return undefined;
  if (selection.capabilityProfile) return selection.capabilityProfile;
  const resource = selection.resource;
  if (resource?.oneofKind === 'local') return resource.local.capabilityProfile;
  if (resource?.oneofKind === 'cloud') return resource.cloud.target.capabilityProfile;
  if (resource?.oneofKind === 'external') return resource.external.target.capabilityProfile;
  return undefined;
}

export function scoreGenerationHint(readiness: ReadinessSnapshot, score: ScoreDocument) {
  if (readiness.runtimeStatus === 'checking') return 'Overtone.host.checking';
  if (readiness.runtimeStatus === 'unavailable') return 'Overtone.host.unavailable';
  if (!readiness.musicCapabilityAvailable) return 'Overtone.setup.music';

  const capability = readiness.musicCapabilityProfile;
  const profile = capability?.detail?.oneofKind === 'music' ? capability.detail.music : undefined;
  if (!profile || (profile.scoreMode !== 'optional' && profile.scoreMode !== 'required')) {
    return 'Overtone.score.configurationNeeded';
  }
  if (!profile.scoreFormats.includes(score.format)) {
    if (score.format === 'midi' && profile.scoreFormats.includes('abc')) return 'Overtone.score.convertToAbc';
    if (score.format === 'abc' && profile.scoreFormats.includes('midi')) return 'Overtone.score.convertToMidi';
    return 'Overtone.score.configurationNeeded';
  }
  const role = capability?.inputRoles.find(item => item.role === 'score' && item.mediaKind === 'score');
  const maxBytes = profile.maxScoreBytes ?? role?.maxItemBytes ?? 1024 * 1024;
  return score.asset.sizeBytes > maxBytes ? 'Overtone.score.modelSizeLimit' : null;
}

export async function probeReadiness(client: NimiAppRuntimeClient, signal: AbortSignal): Promise<ReadinessSnapshot> {
  signal.throwIfAborted();
  const results = await Promise.allSettled([
    client.aiConfig.get({ slotId: OVERTONE_AI_SLOTS.text }),
    client.aiConfig.get({ slotId: OVERTONE_AI_SLOTS.music }),
    client.aiConfig.get({ slotId: OVERTONE_AI_SLOTS.transcribe }),
    client.aiConfig.get({ slotId: OVERTONE_AI_SLOTS.voiceConvert }),
    client.aiConfig.get({ slotId: OVERTONE_AI_SLOTS.separate }),
  ]);
  signal.throwIfAborted();
  // An unavailable effect must not close a project or block unrelated tools.
  const errors = results.filter(result => result.status === 'rejected');
  if (errors.length === results.length) throw errors[0].reason;
  const [text, music, transcription, voiceConvert, separation] = results.map(result =>
    result.status === 'fulfilled' ? result.value.effectiveSelections : [],
  );
  const musicModel = music.find(item => item.capabilityContract === 'music.generate');
  const transcriptionModel = transcription.find(item => item.capabilityContract === 'music.transcribe');
  const voiceModel = voiceConvert.find(item => item.capabilityContract === 'audio.voice.convert');
  const musicCapabilityProfile = effectiveCapabilityProfile(musicModel);
  const musicTranscriptionCapabilityProfile = effectiveCapabilityProfile(transcriptionModel);
  const voiceConvertCapabilityProfile = effectiveCapabilityProfile(voiceModel);
  return {
    runtimeStatus: 'ready',
    textCapabilityAvailable: text.some(item => item.capabilityContract === 'text.generate' && item.state === 'ready'),
    musicCapabilityAvailable: musicModel?.state === 'ready',
    musicTranscriptionAvailable: transcriptionModel?.state === 'ready',
    voiceConvertAvailable: voiceModel?.state === 'ready',
    audioSeparateAvailable: separation.some(item => item.capabilityContract === 'audio.separate' && item.state === 'ready'),
    ...(musicCapabilityProfile ? { musicCapabilityProfile } : {}),
    ...(musicTranscriptionCapabilityProfile ? { musicTranscriptionCapabilityProfile } : {}),
    ...(voiceConvertCapabilityProfile ? { voiceConvertCapabilityProfile } : {}),
  };
}
