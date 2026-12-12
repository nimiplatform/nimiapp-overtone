import { getNimiShell } from '@nimiplatform/app-shell';
import { Button } from '@nimiplatform/kit/ui';
import { useTranslation } from 'react-i18next';
import type { OvertoneAISlotId } from '../readiness.js';

const labels = {
  text: 'Overtone.setup.text',
  music: 'Overtone.setup.music',
  transcribe: 'Overtone.transcription.configure',
  'voice-convert': 'Overtone.voiceConvert.configure',
  separate: 'Overtone.separation.configure',
} satisfies Record<OvertoneAISlotId, string>;

export function ModelSetup({ slotId }: { slotId: OvertoneAISlotId }) {
  const { t } = useTranslation();
  return <Button type="button" tone="secondary" size="sm"
    onClick={() => getNimiShell()?.openCenter({ section: 'models', slotId })}>
    {t(labels[slotId])}
  </Button>;
}

export function ScoreModelHint({ hint }: { hint: string }) {
  const { t } = useTranslation();
  if (hint === 'Overtone.setup.music') return <ModelSetup slotId="music" />;
  return <div className="overtone-row">
    <span>{t(hint)}</span>
    {hint.startsWith('Overtone.score.') ? <ModelSetup slotId="music" /> : null}
  </div>;
}
