import { scrollIntoView } from '../motion.js';
import { useEffect, useRef, useState } from 'react';
import { ScenarioJobStatus, ScenarioType, type ScenarioJob } from '@nimiplatform/sdk/runtime/generated';
import { Button, FieldShell, InlineAlert, NimiText, TextField } from '@nimiplatform/kit/ui';
import { useTranslation } from 'react-i18next';
import { useOvertoneSession } from '../../shell/auth/app-session.js';
import { createMusicJobSignals, createMusicVersion, generateRuntimeMusic } from '../runtime-workflow.js';
import { useOvertonePersistence, useOvertoneActions, useOvertoneState, useAudioCache } from '../store.js';
import { makeId, scoreSourceTakeId, type GenerationJob, type RecoverableMusicResult } from '../types.js';
import { buildMusicPrompt, MAX_MUSIC_DURATION_SECONDS, musicInputValid } from '../exploration.js';
import { useExploration, useMusicIntent } from '../exploration-context.js';
import { OvertoneIcon } from './icons.js';
import { fullSongDraftValid, fullSongInput, songFallsShort } from '../full-song.js';

const JOB_STATUS: Partial<Record<ScenarioJobStatus, GenerationJob['status']>> = {
  [ScenarioJobStatus.SUBMITTED]: 'pending', [ScenarioJobStatus.QUEUED]: 'pending',
  [ScenarioJobStatus.RUNNING]: 'running', [ScenarioJobStatus.COMPLETED]: 'completed',
  [ScenarioJobStatus.FAILED]: 'failed', [ScenarioJobStatus.CANCELED]: 'canceled',
  [ScenarioJobStatus.TIMEOUT]: 'timeout',
};

// @nimi-authority: rule.overtone.workflow.r004
export function GeneratePanel() {
  const { scope } = useOvertoneSession();
  const client = scope.client;
  const { t } = useTranslation();
  const persistence = useOvertonePersistence();
  const { project, readiness } = useOvertoneState();
  const { addTake, setJob, removeJob, rememberResult, captureJob } = useOvertoneActions();
  const creative = useExploration();
  const intent = useMusicIntent();
  const cache = useAudioCache();
  const [styleTags, setStyleTags] = useState('');
  const [sketchBudget, setSketchBudget] = useState<number | null>(null);
  const [seedInput, setSeedInput] = useState('');
  const { musicBusy: generating, setMusicBusy: setGenerating } = creative;
  const [submittedTitle, setSubmittedTitle] = useState('');
  const [error, setError] = useState('');
  const [errorDetail, setErrorDetail] = useState('');
  const [failedResultId, setFailedResultId] = useState('');
  const [notice, setNotice] = useState('');
  const [stopping, setStopping] = useState(false);
  const active = useRef<ReturnType<typeof createMusicJobSignals> | null>(null);
  const brief = project?.brief;
  const song = creative.stage === 'song' ? project?.fullSong : null;
  const songValid = !!song && fullSongDraftValid(song);
  const songInput = song ? fullSongInput(song) : null;
  const lyrics = songInput?.lyrics ?? (project?.lyrics?.text.trim() || '');
  const inputScore = song ? undefined : project?.scores.find(score => score.scoreId === project.generationScoreId);
  const prompt = songInput?.prompt ?? (brief ? buildMusicPrompt(brief, styleTags, intent.energy, intent.surprise) : inputScore ? 'Create a new arrangement from the supplied musical score.' : '');
  const musicProfile = readiness.musicCapabilityProfile?.detail?.oneofKind === 'music' ? readiness.musicCapabilityProfile.detail.music : undefined;
  const scoreSupported = Boolean(musicProfile && (musicProfile.scoreMode === 'optional' || musicProfile.scoreMode === 'required'));
  const profile = inputScore ? (scoreSupported ? musicProfile : undefined) : (musicProfile && musicProfile.scoreMode !== 'required' ? musicProfile : undefined);
  const maxDurationSeconds = profile?.maxDurationSeconds ?? MAX_MUSIC_DURATION_SECONDS;
  const defaultDurationSeconds = profile?.defaultDurationSeconds;
  const scoreRole = readiness.musicCapabilityProfile?.inputRoles.find(role => role.role === 'score' && role.mediaKind === 'score');
  const maxScoreBytes = profile?.maxScoreBytes ?? scoreRole?.maxItemBytes ?? 1024 * 1024;
  const durationSeconds = inputScore ? project?.scoreBudgetSeconds ?? 20 : song?.durationSeconds ?? sketchBudget ?? defaultDurationSeconds;
  const budgetValid = !!profile && (durationSeconds === undefined
    || (Number.isInteger(durationSeconds) && durationSeconds > 0 && durationSeconds <= maxDurationSeconds));
  const seed = seedInput.trim() ? Number(seedInput) : undefined;
  const seedValid = seed === undefined || (profile?.supportsSeed && Number.isSafeInteger(seed) && seed >= 0 && seed <= 4294967295);
  const hasRecoverable = project?.recoverableResults?.some(result => result.promptSnapshot === prompt && result.lyricsSnapshot === lyrics) ?? false;
  const canGenerate = Boolean(!persistence.maintenance.busy && persistence.operationCount === 0 && seedValid && budgetValid && profile && musicInputValid(prompt, lyrics, profile) && readiness.musicCapabilityAvailable
    && (!inputScore || (profile.scoreFormats.includes(inputScore.format) && inputScore.asset.sizeBytes <= maxScoreBytes))
    && (song ? songValid && !creative.songCandidate && !creative.arranging : inputScore || !creative.ideaDirty));
  const nextExplore = !inputScore && !generating && creative.ideaDirty && !creative.proposalsCurrent;
  const nextApply = !inputScore && !generating && creative.proposalsCurrent && creative.chosen !== creative.focusedDirection;
  const focusedTitle = creative.directions[creative.focusedDirection]?.brief.title;
  const errorMessage = failedResultId
    ? project?.recoverableResults?.some(result => result.jobId === failedResultId) ? t('Overtone.recovery.failedAfterGeneration') : ''
    : error;

  useEffect(() => () => active.current?.stopObserving(), []);

  function cancelGeneration() {
    const operation = active.current;
    if (!operation || operation.cancelSignal.aborted) return;
    setStopping(true);
    setNotice(t('Overtone.generate.cancelRequested'));
    operation.requestCancel();
  }

  async function generate() {
    if (!project || !canGenerate || active.current) return;
    const jobSignals = createMusicJobSignals(scope.signal);
    const { signal, cancelSignal } = jobSignals;
    active.current = jobSignals;
    setGenerating(true);
    const title = inputScore?.title || song?.title || brief?.title || t('Overtone.playground.ownDirection');
    setSubmittedTitle(title);
    setError('');
    setFailedResultId('');
    setErrorDetail('');
    setNotice('');
    let jobId = '';
    let latestJob: ScenarioJob | undefined;
    let completed = false;
    let release: (() => void) | undefined;
    const submission: Omit<RecoverableMusicResult, 'jobId'> = {
      clientSubmissionId: makeId('music'), projectId: project.projectId,
      title: t(song ? 'Overtone.song.takeTitle' : 'Overtone.generate.takeTitle', { title, number: project.takes.length + (project.recoverableResults?.length ?? 0) + 1 }).slice(0,80),
      parentTakeId: inputScore ? scoreSourceTakeId(project, inputScore.scoreId) : song?.sourceTakeId ?? creative.parentTakeId, promptSnapshot: prompt, lyricsSnapshot: lyrics, styleSnapshot: song ? undefined : styleTags,
      ...(durationSeconds !== undefined ? { targetDurationSeconds: durationSeconds } : {}),
      creationMode: song || (inputScore && (durationSeconds ?? 0) > 20) ? 'song' : 'sketch', createdAt: Date.now(),
      ...(inputScore ? { inputScoreId: inputScore.scoreId, scoreConditioning: 'melody-and-harmony' as const } : {}),
      returnGeneratedScore: profile?.supportsGeneratedScore === true,
      ...(seed !== undefined ? { seed } : {}),
    };
    try {
      release = persistence.beginOperation(project.projectId);
      await rememberResult(submission, project.projectId);
      signal.throwIfAborted();
      cancelSignal.throwIfAborted();
      const result = await generateRuntimeMusic({
        client: client, cache, operation: submission, score: inputScore, signal, cancelSignal,
        onJobUpdate(job) {
          if (signal.aborted) return;
          latestJob = job;
          const status = JOB_STATUS[job.status];
          if (jobId !== job.jobId) captureJob(submission.clientSubmissionId, job.jobId);
          jobId = job.jobId;
          if (status === 'completed' && job.scenarioType === ScenarioType.MUSIC_GENERATE) {
            completed = true;
          }
          if (!status || job.scenarioType !== ScenarioType.MUSIC_GENERATE) { setError(t('Overtone.generate.invalidStatus')); jobSignals.stopObserving(); return; }
          setJob({ jobId, status });
        },
      });
      signal.throwIfAborted();
      cancelSignal.throwIfAborted();
      const version = createMusicVersion(submission, result);
      await addTake(project.projectId, version.take, version.score);
      if (song) setNotice(t(songFallsShort(result.durationSeconds, song.durationSeconds) ? 'Overtone.song.shortResultNotice' : 'Overtone.song.readyNotice', {
        actual: Math.round(result.durationSeconds), target: song.durationSeconds,
      }));
      requestAnimationFrame(() => scrollIntoView(document.querySelector('.overtone-takes-stack'), { behavior: 'smooth', block: 'start' }));
    } catch (cause) {
      if (signal.aborted) return;
      if (cancelSignal.aborted) {
        const stopped = latestJob?.status === ScenarioJobStatus.CANCELED
          ? await client.ai.scenarioJobs.get(latestJob.jobId).catch(() => undefined)
          : undefined;
        if (signal.aborted) return;
        const confirmed = stopped?.job.status === 'canceled'
          && (stopped.job.stopOutcome === 'confirmed' || stopped.job.stopOutcome === 'not-dispatched');
        setNotice(t(confirmed ? 'Overtone.generate.cancelConfirmed' : completed ? 'Overtone.generate.cancelCompleted' : 'Overtone.generate.cancelUnconfirmed'));
        return;
      }
      const reason = (cause as { reasonCode?: string })?.reasonCode;
      const message = cause instanceof Error ? cause.message : String(cause);
      const actionHint = (cause as { actionHint?: string })?.actionHint;
      setErrorDetail([reason, actionHint, message !== reason ? message : ''].filter(Boolean).join(' · '));
      if (completed) setFailedResultId(jobId);
      setError(completed ? t('Overtone.recovery.failedAfterGeneration') : reason === 'ai-media-option-unsupported' ? t('Overtone.playground.musicRejected') : message);
    } finally {
      release?.();
      if (jobId) removeJob(jobId);
      active.current = null;
      setGenerating(false);
      setStopping(false);
    }
  }

  if (song) return <section className="overtone-generate ot-song-generate" data-testid="overtone-music-generation">
    <div className="ot-generation-draft"><p className="overtone-generate__target">{generating ? t('Overtone.song.renderingTarget', { title: submittedTitle }) : t('Overtone.song.generationTarget', { title: song.title })}</p>
      {!(song.sections.length ? readiness.musicCapabilityAvailable : readiness.textCapabilityAvailable) ?
        <NimiText role="helper">{t(song.sections.length ? 'Overtone.setup.music' : 'Overtone.setup.text')}</NimiText> : null}
      {generating || song.sections.length ? <NimiText role="helper">{t(generating ? 'Overtone.song.renderingHint' : !songValid ? 'Overtone.song.incompleteDraft' : 'Overtone.song.durationHint')}</NimiText> : null}
      {notice ? <p className="ot-song-result-notice" role="status">{notice}</p> : null}
      {errorMessage ? <InlineAlert tone="warning">{errorMessage}{errorDetail ? <details><summary>{t('Overtone.playground.errorDetails')}</summary>{errorDetail}</details> : null}</InlineAlert> : null}
    </div>
    <div className="overtone-row"><Button tone={hasRecoverable ? 'secondary' : 'primary'} className="ot-generate-button" data-next-action={!song.sections.length ? 'arrange-song' : 'generate-song'}
      loading={generating || creative.arranging}
      disabled={generating || creative.arranging || (song.sections.length ? !canGenerate : !readiness.textCapabilityAvailable)}
      onClick={() => song.sections.length ? void generate() : void creative.arrangeSong()} leadingIcon={<OvertoneIcon name="music"/>}>
      {t(generating ? 'Overtone.song.rendering' : creative.arranging ? 'Overtone.song.arranging' : !song.sections.length ? 'Overtone.song.arrange' : 'Overtone.song.generate')}
    </Button>{creative.arranging ? <Button tone="secondary" onClick={creative.cancelSongArrangement}>{t('Overtone.text.cancel')}</Button> : null}{generating ? <Button tone="secondary" disabled={stopping} onClick={cancelGeneration}>{t('Overtone.generate.cancel')}</Button> : null}</div>
  </section>;

  return (
    <section className="overtone-generate" id="overtone-generate-panel" data-testid="overtone-music-generation">
      <div className="ot-generation-draft">
      {inputScore ? <p className="overtone-generate__target">{t('Overtone.score.generationTarget', { title: `${project!.scores.indexOf(inputScore) + 1}. ${inputScore.title}`, seconds: project?.scoreBudgetSeconds ?? 20 })}</p>
        : nextApply ? <p className="overtone-generate__target">{t('Overtone.studio.applyTarget', { title: focusedTitle })}</p>
        : brief ? <p className="overtone-generate__target">{t('Overtone.playground.generationTarget', { title: generating ? submittedTitle : brief.title || t('Overtone.playground.ownDirection') })}</p> : null}
      {!nextApply && (inputScore || brief?.description.trim()) && !readiness.musicCapabilityAvailable ?
        <NimiText role="helper">{t('Overtone.setup.music')}</NimiText> : inputScore && !profile ? <NimiText role="helper">{t('Overtone.score.configurationNeeded')}</NimiText> : nextExplore ? <div className="ot-generation-note"><NimiText role="helper">{t('Overtone.studio.unappliedShort')}</NimiText>
        <Button tone="ghost" size="sm" onClick={creative.restoreAppliedIdea}>{t('Overtone.playground.keepDirection')}</Button></div>
        : !nextApply && !canGenerate && !generating && (!brief?.description.trim() || !lyrics || readiness.musicCapabilityAvailable)
          ? <NimiText role="helper">{t(!brief?.description.trim() ? 'Overtone.playground.needDirection' : !lyrics ? 'Overtone.playground.needLyrics' : 'Overtone.playground.invalidInput')}</NimiText> : null}
      {!inputScore && !song && profile ? <FieldShell label={t('Overtone.score.budget')} message={defaultDurationSeconds === undefined
        ? t('Overtone.generate.modelChoosesDuration') : t('Overtone.generate.budgetHint', { seconds: defaultDurationSeconds })}>
        <TextField type="number" min={1} max={maxDurationSeconds} step={1} value={durationSeconds ?? ''} disabled={generating} onChange={event => setSketchBudget(event.target.value === '' ? null : Number(event.target.value))} />
      </FieldShell> : null}
      {profile?.lyricsMode === 'unsupported' && lyrics.trim() ? <InlineAlert tone="warning">{t('Overtone.generate.lyricsUnsupported')}</InlineAlert> : null}
      {notice ? <p className="ot-song-result-notice" role="status">{notice}</p> : null}
      {errorMessage ? <InlineAlert tone="warning">{errorMessage}{errorDetail ? <details><summary>{t('Overtone.playground.errorDetails')}</summary>{errorDetail}</details> : null}</InlineAlert> : null}
      <div className="ot-generation-tools"><Button className="ot-tool-button" tone="ghost" size="sm" aria-expanded={creative.notesOpen} aria-controls="ot-notebook" leadingIcon={<OvertoneIcon name="notes" size={15} />} onClick={() => creative.setNotesOpen(!creative.notesOpen)}>{t('Overtone.studio.editDraft')}</Button>
      <details className="overtone-style-details"><summary>{t('Overtone.score.options')}</summary><FieldShell label={t('Overtone.generate.styleTags')}>
        <TextField id="overtone-style-tags" value={styleTags} disabled={generating}
          onChange={(event) => setStyleTags(event.target.value)}
          maxLength={400} placeholder={t('Overtone.generate.stylePlaceholder')} />
      </FieldShell>
        {profile?.supportsSeed || seedInput ? <FieldShell label={t('Overtone.score.seed')} message={!seedValid ? t('Overtone.score.seedInvalid') : undefined} messageTone="warning">
          <TextField type="number" min={0} max={4294967295} step={1} value={seedInput} disabled={generating} onChange={event => setSeedInput(event.target.value)} />
        </FieldShell> : null}
      </details>
      </div></div>
      {nextExplore ? null : <div className="overtone-row">
        <Button type="button" tone={hasRecoverable && !nextApply ? 'secondary' : 'primary'} className="ot-generate-button" data-next-action={nextApply ? 'apply' : 'generate'} loading={generating}
          onClick={() => {
            if (nextApply) { creative.chooseDirection(creative.focusedDirection); return; }
            void generate();
          }}
          disabled={generating || (nextApply ? creative.exploring : !canGenerate)}>
          <OvertoneIcon name={nextApply ? 'arrow' : 'music'} />
          {t(generating ? 'Overtone.generate.submitting' : nextApply ? 'Overtone.studio.applyNext' : inputScore ? 'Overtone.score.generate'
            : durationSeconds === undefined ? 'Overtone.generate.modelLengthPreview' : 'Overtone.generate.submit')}
        </Button>
        {generating ? <Button type="button" tone="secondary" disabled={stopping} onClick={cancelGeneration}>
          {t('Overtone.generate.cancel')}
        </Button> : null}
      </div>}
    </section>
  );
}
