import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, NimiText, OverlayShell } from '@nimiplatform/kit/ui';
import { useTranslation } from 'react-i18next';
import { useOvertoneSession } from '../../shell/auth/app-session.js';
import { probeReadiness } from '../readiness.js';
import { useOvertoneActions, useOvertoneState } from '../store.js';

export function AIConfigPanel() {
  const { scope, shell } = useOvertoneSession();
  const client = scope.client;
  const { t } = useTranslation();
  const { readiness, aiSettingsOpen } = useOvertoneState();
  const { setReadiness, setAISettingsOpen } = useOvertoneActions();
  const open = aiSettingsOpen;
  const setOpen = setAISettingsOpen;
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await shell?.refreshSlots();
      scope.signal.throwIfAborted();
      setReadiness(await probeReadiness(client, scope.signal));
    } catch {
      // Readiness errors are surfaced in probeReadiness.
    } finally {
      if (!scope.signal.aborted) setRefreshing(false);
    }
  }, [client, scope, setReadiness, shell]);

  useEffect(() => {
    if (open) void refresh();
  }, [open, refresh]);

  const setupNeeded = readiness.runtimeStatus === 'ready'
    && (!readiness.textCapabilityAvailable || !readiness.musicCapabilityAvailable);
  const autoOpened = useRef(false);
  useEffect(() => {
    if (autoOpened.current || !setupNeeded) return;
    autoOpened.current = true;
    setOpen(true);
  }, [setupNeeded, setOpen]);

  const openSlotDrawer = useCallback((slotId: 'text' | 'music' | 'transcribe' | 'voice-convert' | 'separate') => {
    setOpen(false);
    if (slotId === 'text') shell?.openModelDrawer('text');
    else if (slotId === 'music') shell?.openModelDrawer('music');
    else if (slotId === 'transcribe') shell?.openModelDrawer('transcribe');
    else if (slotId === 'voice-convert') shell?.openModelDrawer('voice-convert');
    else shell?.openModelDrawer('separate');
  }, [setOpen, shell]);

  const renderSlotRow = (input: {
    readonly title: string;
    readonly description: string;
    readonly ready: boolean;
    readonly pill: ReactNode;
    readonly onConfigure: () => void;
  }) => (
    <div className="ot-ai-slot-row" data-ready={input.ready}>
      <div className="ot-ai-slot-row__info">
        <div className="ot-ai-slot-row__head">
          <strong>{input.title}</strong>
          <span className="ot-ai-slot-status" data-ready={input.ready}>
            {t(input.ready ? 'Overtone.configuration.configured' : 'Overtone.configuration.empty')}
          </span>
        </div>
        <NimiText role="helper">{input.description}</NimiText>
      </div>
      <div className="ot-ai-slot-row__control" onClickCapture={() => { if (shell) setOpen(false); }}>
        {input.pill}
        {shell ? (
          <Button type="button" tone="secondary" size="sm" onClick={input.onConfigure}>
            {t('Overtone.configuration.activeModelHint')}
          </Button>
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      <Button
        type="button"
        className="ot-ai-settings"
        tone="secondary"
        size="sm"
        onClick={() => setOpen(true)}
        disabled={readiness.runtimeStatus !== 'ready'}
      >
        {t('Overtone.configuration.title')}
        {setupNeeded ? <span className="ot-ai-settings-dot" aria-hidden="true" /> : null}
      </Button>
      <OverlayShell
        open={open}
        onClose={() => setOpen(false)}
        kind="dialog"
        size="md"
        footer={(
          <div className="overtone-row overtone-row--between">
            <Button type="button" tone="ghost" size="sm" disabled={refreshing} onClick={() => void refresh()}>
              {t('Overtone.configuration.retry')}
            </Button>
            <Button type="button" tone="secondary" onClick={() => setOpen(false)}>
              {t('Overtone.configuration.close')}
            </Button>
          </div>
        )}
        contentClassName="overtone-section ot-ai-config-content"
        title={t('Overtone.configuration.dialogTitle')}
      >
        <div className="ot-ai-config">
          <h2>{t('Overtone.configuration.capabilities')}</h2>
          <div className="ot-ai-slot-list">
            {renderSlotRow({
              title: t('Overtone.configuration.text'),
              description: t('Overtone.configuration.textHint'),
              ready: readiness.textCapabilityAvailable,
              pill: <nimi-model-pill slot-id="text" />,
              onConfigure: () => openSlotDrawer('text'),
            })}
            {renderSlotRow({
              title: t('Overtone.configuration.music'),
              description: t('Overtone.configuration.musicHint'),
              ready: readiness.musicCapabilityAvailable,
              pill: <nimi-model-pill slot-id="music" />,
              onConfigure: () => openSlotDrawer('music'),
            })}
            {renderSlotRow({
              title: t('Overtone.transcription.configurationLabel'),
              description: t('Overtone.transcription.configurationHint'),
              ready: Boolean(readiness.musicTranscriptionAvailable),
              pill: <nimi-model-pill slot-id="transcribe" />,
              onConfigure: () => openSlotDrawer('transcribe'),
            })}
            {renderSlotRow({
              title: t('Overtone.voiceConvert.configurationLabel'),
              description: t('Overtone.voiceConvert.configurationHint'),
              ready: Boolean(readiness.voiceConvertAvailable),
              pill: <nimi-model-pill slot-id="voice-convert" />,
              onConfigure: () => openSlotDrawer('voice-convert'),
            })}
            {renderSlotRow({
              title: t('Overtone.separation.configurationLabel'),
              description: t('Overtone.separation.configurationHint'),
              ready: Boolean(readiness.audioSeparateAvailable),
              pill: <nimi-model-pill slot-id="separate" />,
              onConfigure: () => openSlotDrawer('separate'),
            })}
          </div>
        </div>
      </OverlayShell>
    </>
  );
}
