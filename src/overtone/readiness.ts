// Readiness is derived only from the protected Local App session and portable
// App AIConfig.

import type { NimiAppRuntimeClient } from '@nimiplatform/sdk';
import type { NimiAIConfigEffectiveSelection, NimiCapabilityProfile } from '@nimiplatform/sdk/ai';
import type { ReadinessSnapshot } from './types.js';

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

export async function probeReadiness(client: NimiAppRuntimeClient, signal: AbortSignal): Promise<ReadinessSnapshot> {
  const base: ReadinessSnapshot = {
    runtimeStatus: 'checking',
    textCapabilityAvailable: false,
    musicCapabilityAvailable: false,
  };

  try {
    signal.throwIfAborted();
    const [textConfig, musicConfig, transcribeConfig, voiceConvertConfig, separateConfig] = await Promise.all([
      client.aiConfig.get({ slotId: OVERTONE_AI_SLOTS.text }),
      client.aiConfig.get({ slotId: OVERTONE_AI_SLOTS.music }),
      client.aiConfig.get({ slotId: OVERTONE_AI_SLOTS.transcribe }),
      client.aiConfig.get({ slotId: OVERTONE_AI_SLOTS.voiceConvert }),
      client.aiConfig.get({ slotId: OVERTONE_AI_SLOTS.separate }),
    ]);
    signal.throwIfAborted();
    const text = textConfig.effectiveSelections.find(item => item.capabilityContract === 'text.generate');
    const music = musicConfig.effectiveSelections.find(item => item.capabilityContract === 'music.generate');
    const transcription = transcribeConfig.effectiveSelections.find(item => item.capabilityContract === 'music.transcribe');
    const voiceConvert = voiceConvertConfig.effectiveSelections.find(item => item.capabilityContract === 'audio.voice.convert');
    const separation = separateConfig.effectiveSelections.find(item => item.capabilityContract === 'audio.separate');
    const musicCapabilityProfile = effectiveCapabilityProfile(music);
    const musicTranscriptionCapabilityProfile = effectiveCapabilityProfile(transcription);
    const voiceConvertCapabilityProfile = effectiveCapabilityProfile(voiceConvert);
    return {
      ...base,
      runtimeStatus: 'ready',
      textCapabilityAvailable: text?.state === 'ready',
      musicCapabilityAvailable: music?.state === 'ready',
      musicTranscriptionAvailable: transcription?.state === 'ready',
      voiceConvertAvailable: voiceConvert?.state === 'ready',
      audioSeparateAvailable: separation?.state === 'ready',
      ...(musicCapabilityProfile ? { musicCapabilityProfile } : {}),
      ...(musicTranscriptionCapabilityProfile ? { musicTranscriptionCapabilityProfile } : {}),
      ...(voiceConvertCapabilityProfile ? { voiceConvertCapabilityProfile } : {}),
    };
  } catch (error) {
    return {
      ...base,
      runtimeStatus: 'unavailable',
      runtimeErrorMessage: error instanceof Error ? error.message : String(error),
    };
  }
}
