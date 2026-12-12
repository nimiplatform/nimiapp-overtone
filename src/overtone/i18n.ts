import i18n, { type Resource } from 'i18next';
import { initReactI18next } from 'react-i18next';

export const OVERTONE_LOCALES = ['en', 'zh'] as const;
export type OvertoneLocale = typeof OVERTONE_LOCALES[number];

const OVERTONE_LOCALE_STORAGE_KEY = 'nimi.overtone:locale.v1';

export const overtoneI18nResources = {
  "en": {
    "translation": {
      "Overtone": {
        "session": { "offlineDraft": "Unsaved edits remain in this page. Reconnect and explicitly retry saving. Signing out or closing the page discards them." },
        "transcription": {
          "title": "Find the score in a recording", "intro": "Make an editable score draft from a recording. Notes and chords are estimates; lyrics need to be provided separately. Compare the draft with the original before making a new arrangement.",
          "source": "Recording: {{title}}", "selectRecording": "Select one of your saved recordings first.",
          "configure": "Use the Nimi button on the side to choose a transcription model that produces ABC scores.",
          "part": "What to transcribe", "parts": { "vocal-melody": "Vocal melody", "lead-sheet": "Melody and chords", "full-arrangement": "Full arrangement" },
          "range": "Recording range", "full": "Whole recording", "selection": "Choose a time range", "start": "Start in seconds (blank = beginning)", "end": "End in seconds (blank = end)",
          "run": "Make a score draft", "saved": "The score and available musical timeline are saved with the original recording.",
          "failed": "This score could not be completed or saved. Your recording is unchanged.", "stopped": "Stop requested. You can check the original task from its recovery entry.",
          "canceling": "Stopping… Audio preparation may need up to a minute to settle.", "abandon": "Abandon preparation", "cancel": "Cancel task",
          "stages": { "preparing": "Preparing the recording…", "recovering": "Checking the original task…", "pending": "Waiting for the model…", "running": "Estimating notes and chords…", "saving": "Saving the complete score result…" },
          "estimate": "Estimated score", "completeness": { "unknown": "Completeness is not reported by the model", "complete": "Processing complete; musical accuracy needs review", "truncated": "The estimated score is truncated" },
          "openScore": "Review and edit score", "listenSource": "Listen to the original", "recovery": "Check the original task and save its result without re-running the model. If no job was created, remove this entry before starting again.",
          "restore": "Check original task"
        },
        "voiceConvert": {
          "title": "Voice conversion",
          "shortLabel": "Voice conversion",
          "intro": "Convert one vocal into another voice, keep the accompaniment you specify, then mix them. The source vocal, the target voice reference and the accompaniment stay three separate inputs. Existing recordings are never changed.",
          "configure": "Use the Nimi button on the side to choose a voice conversion model.",
          "source": "Source vocal", "choose": "Choose a recording",
          "range": "Vocal range", "targetRange": "Voice reference range", "full": "Whole recording", "selection": "Choose a time range",
          "start": "Start in seconds (blank = beginning)", "end": "End in seconds (blank = end)",
          "targetStart": "Reference start in seconds (blank = beginning)", "targetEnd": "Reference end in seconds (blank = end)",
          "rangeInvalid": "The vocal range must start before it ends and stay inside the recording.",
          "targetRangeInvalid": "The voice reference range must start before it ends and stay inside the reference recording.",
          "reference": "Voice reference recording",
          "referenceHint": "Another project recording supplies the target voice. The source vocal keeps its melody, words and timing.",
          "accompaniment": "Accompaniment to keep", "accompanimentHint": "This recording stays unchanged and is kept under the converted vocal.",
          "semitone": "Key shift in semitones (-12 to 12)",
          "semitoneHint": "Leave empty or 0 to keep the source key. The key is never estimated automatically.",
          "semitoneInvalid": "Enter a whole number of semitones within the shown range, or leave blank to keep the source key.",
          "run": "Convert the vocal",
          "stages": {
            "preparing": "Preparing the three inputs…", "recovering": "Checking the original task…", "pending": "Waiting for the model…",
            "running": "Converting the vocal…", "deriving": "Preparing the mix domain…", "mixing": "Mixing the vocal with the kept accompaniment…",
            "saving": "Saving the new versions…"
          },
          "abandon": "Abandon preparation", "cancel": "Cancel task",
          "canceling": "Stopping… Audio preparation may need up to a minute to settle.",
          "stopped": "Stop requested. Your original recordings remain playable. Check the original task from its recovery entry.",
          "failed": "This voice conversion could not be completed or saved. Your recordings are unchanged.",
          "saved": "Saved as new versions. Tail: {{relation}}, {{deltaMs}} ms. The source vocal and the kept accompaniment are unchanged.",
          "mixPeak": "Mix peak {{peak}}, within full scale.",
          "mixPeakOver": "Mix peak {{peak}} exceeds full scale (1.000). The float WAV preserves these samples as-is, but playback or conversion to fixed-point audio will clip them.",
          "lengthRelation": { "EXACT": "exact length match", "MODEL_FRAME_ROUNDING": "model frame rounding" },
          "tailFacts": "Tail: {{relation}}, {{deltaMs}} ms",
          "mixFacts": "Mix domain {{rate}} Hz · {{channels}} ch · padded to the longest track",
          "retainedFacts": "Kept accompaniment: {{title}}",
          "recovery": "Check the original voice conversion task and save its result without re-running the model. If no job was created, remove this entry before starting again.",
          "restore": "Check original task",
          "takeTitle": "{{title}} · Voice {{number}}", "mixTakeTitle": "{{title}} · Mix {{number}}",
          "tracks": "Voice conversion tracks", "trackVocal": "Converted vocal", "trackAccompaniment": "Kept accompaniment", "trackMix": "Mix", "trackDiscarded": "Discarded, so it cannot be played",
          "exportTrack": "Export WAV",
          "placementFacts": "Vocal placed at frame {{start}} of the mix domain ({{rate}} Hz)"
        },
        "separation": {
          "title": "Separate vocals and background",
          "shortLabel": "Separation",
          "intro": "Split one of your recordings into vocals and background. Ask for instrument stems when the selected configuration supports them. The source recording stays unchanged.",
          "configure": "Use the Nimi button on the side to choose a stem separation model.",
          "source": "Recording to separate", "choose": "Choose a recording",
          "range": "Range to separate", "full": "Whole recording", "selection": "Choose a time range",
          "start": "Start in seconds (blank = beginning)", "end": "End in seconds (blank = end)",
          "instrumentParts": "Instrument stems", "instrumentPartsHint": "Also return drums, bass and other stems when the selected implementation supports them.",
          "instrumentPartsNo": "Vocals and background only", "instrumentPartsYes": "Also separate instrument stems",
          "run": "Separate this recording",
          "stages": { "preparing": "Preparing the recording…", "recovering": "Checking the original task…", "pending": "Waiting for the model…", "running": "Separating the stems…", "saving": "Saving the stems…" },
          "abandon": "Abandon preparation", "cancel": "Cancel task",
          "canceling": "Stopping… Audio preparation may need up to a minute to settle.",
          "stopped": "Stop requested. Your original recording remains playable. Check the original task from its recovery entry.",
          "failed": "This separation could not be completed or saved. Your recordings are unchanged.",
          "saved": "Saved {{count}} stems as new versions. The source recording is unchanged.",
          "takeTitle": "{{title}} · Separation", "stemTitle": "{{title}} · {{stem}} {{number}}",
          "stems": { "vocals": "Vocals", "background": "Background", "drums": "Drums", "bass": "Bass", "other": "Other" },
          "stemFacts": "Separated stem: {{stem}} · {{start}}–{{end}} s of the source recording",
          "recovery": "Check the original separation task and save its result without running the model again.",
          "recoveryMissingJob": "No job was recorded for this entry, so it cannot be restored. Remove this entry before starting again.",
          "restore": "Check original task",
        },
        "recording": {
          "import": "Import a song or recording", "hint": "MP3, WAV or FLAC · up to 10 minutes and 512 MiB. Keep the original and an editable audio copy.",
          "imported": "Imported recording", "localRender": "Local mix", "abandon": "Abandon import",
          "abandoning": "Abandoning import. Audio preparation may take up to a minute to finish.",
          "failed": "This recording could not be imported. The file on your device is unchanged.",
          "stages": { "copying": "Saving the original…", "preparing": "Preparing the audio…", "checking": "Checking the audio and building its waveform…", "saving": "Saving this recording to the project…" }
        },
        "score": {
          "title": "Scores and new arrangements",
          "intro": "Keep a score, try a melody change, then ask for a new recording. The original stays available.",
          "import": "Import ABC or MIDI",
          "chooseScore": "Choose a score",
          "untitled": "Untitled score",
          "loading": "Opening the saved score…",
          "truncated": "This generated plan was cut off. Review it before using it as a complete score.",
          "useScore": "Use this score for generation",
          "usingScore": "Selected for the next generation",
          "options": "Creative settings",
          "seed": "Random seed (optional, 0–4294967295)",
          "seedInvalid": "Enter a whole-number seed within the shown range, or leave blank.",
          "clearCondition": "Return to words only",
          "reveal": "Show saved score file", "download": "Download saved score", "share": "Save or share score…",
          "regenerationHint": "This creates new audio from the score. It does not preserve the previous accompaniment or untouched audio regions.",
          "voice": "Melody voice or track",
          "deriveHint": "Choose one melody for an editable copy. Other voices stay in the original. Saving the copy accepts the listed changes.",
          "derive": "Make an editable melody copy",
          "melodyVoice": "Melody",
          "track": "Track {{number}}",
          "source": "ABC source (advanced)",
          "saveSource": "Save source as a new score",
          "editTitle": "Edit the melody",
          "hearBefore": "Hear before",
          "hearAfter": "Hear changes",
          "stop": "Stop preview",
          "undo": "Undo",
          "synthHint": "Preview the visible beat range with a local synthesizer. This is not an AI singer or a rendering of the accompaniment.",
          "previousPhrase": "Previous range",
          "nextPhrase": "Next range",
          "selectPhrase": "Select this range",
          "beatWindow": "Beats {{from}}–{{to}}",
          "melodyRoll": "Editable melody notes",
          "noteLabel": "{{pitch}}, beat {{beat}}, length {{duration}} beats",
          "rest": "Rest",
          "keyboardHint": "Click a note to select it; Shift-click adds notes. Up and down arrows change pitch by one semitone. Tied notes are selected together.",
          "selectedCount": "{{count}} selected",
          "lower": "One semitone lower",
          "raise": "One semitone higher",
          "onset": "Start beat (first beat is 1)",
          "duration": "Length in beats",
          "chord": "Chord here",
          "section": "Section label here",
          "applyNote": "Apply note timing and labels",
          "tempo": "Tempo (quarter notes per minute)",
          "key": "Transpose to key",
          "applyScore": "Apply tempo and key",
          "keyHint": "Use a key such as D, Bb or Am. Major/minor mode stays the same; notes and chord roots transpose together.",
          "editRejected": "This change would create invalid timing, overlaps or a broken tie. The last valid melody is kept.",
          "saveCopy": "Save this melody as a new score",
          "unavailable": "This score operation could not be completed. The original is kept; review the details or try another melody voice.",
          "configurationNeeded": "Use the Nimi button on the side to choose a music model that can generate from this score.",
          "convertToAbc": "This model accepts ABC scores. Make an editable melody copy and save it as ABC, or choose another music model.",
          "convertToMidi": "This model accepts MIDI scores. Review the MIDI conversion below or choose another music model.",
          "modelSizeLimit": "This score exceeds the selected model’s size limit. Use a smaller score or choose another music model.",
          "budget": "Generation budget",
          "seconds": "{{count}} seconds",
          "viewParent": "View the source score",
          "generationTarget": "Generate from “{{title}}” · budget {{seconds}} seconds",
          "generate": "Generate from score",
          "budgetLimit": "Reached the generation budget; the song may not have ended.",
          "openGenerated": "Open generation plan",
          "openInput": "View the score used",
          "convertMidi": "Review conversion to MIDI",
          "conversionReview": "MIDI conversion review",
          "midiConversionHint": "Save the playable note voices as a separate MIDI file. This does not create an audio recording or preserve the full notation.",
          "acceptMidi": "Accept changes and save MIDI copy",
          "cancelConversion": "Keep the original only",
          "originalNotation": "Preserved original score",
          "origins": {
            "generated-plan": "Generation plan",
            "transcription-estimate": "Transcription estimate",
            "imported": "Imported",
            "author-edit": "Author revision",
            "explicit-conversion": "Converted copy"
          },
          "losses": {
            "omitted-voices": "Only the selected voice is included in this copy; the complete original is retained.",
            "omitted-tracks": "Other MIDI tracks are omitted from the copy.",
            "midi-no-chord-symbols": "Chord symbols are not recovered from MIDI.",
            "midi-controllers": "Controllers and pitch bends are not part of this editable copy.",
            "midi-dynamics": "Variable MIDI velocities are not preserved in this melody notation.",
            "quantization": "Note positions and lengths are rounded to the nearest sixteenth-note grid.",
            "tempo-changes": "Tempo changes become one starting tempo.",
            "key-changes": "Key changes become one starting key.",
            "implicit-tempo": "No starting tempo was recorded; this copy uses 120 quarter notes per minute.",
            "implicit-meter": "No starting meter was recorded; this copy uses 4/4.",
            "tempo-rounded": "The starting tempo is rounded to a whole number.",
            "abc-labels": "ABC comments and section labels are omitted.",
            "abc-meter-changes": "Only the starting meter is written as MIDI metadata.",
            "abc-tempo-changes": "Only the starting tempo is written; later tempo changes are reflected in MIDI note spacing.",
            "abc-key-changes": "Only the starting key is written as MIDI metadata."
          },
          "errors": {
            "OVERTONE_ABC_INVALID": "The ABC contains notation errors. Correct the source before importing or saving it.",
            "OVERTONE_SCORE_TOO_LARGE": "Choose a non-empty score no larger than 1 MiB.",
            "OVERTONE_SCORE_FORMAT_UNSUPPORTED": "Choose an ABC or MIDI score file.",
            "OVERTONE_MIDI_EMPTY": "No note track was found in this MIDI file.",
            "score-midi-polyphony": "This track contains simultaneous notes. Choose a monophonic melody track; no notes were discarded.",
            "score-repeat-unsupported": "This editor does not expand repeat signs. Keep the original score, or write out the repeats in the source.",
            "score-key-mode-change": "Transposition keeps major/minor mode. Choose another key in the same mode.",
            "score-overlap": "The new timing overlaps another note. Shorten or move the note first.",
            "score-tie-invalid": "A tie must join adjacent notes of the same pitch.",
            "score-note-invalid": "Use a positive note length and a MIDI pitch between 0 and 127.",
            "score-number-invalid": "Enter a beat value such as 2, 1.5 or 3/2.",
            "score-syntax-unsupported": "This score contains notation not supported by the structured editor. The full source is preserved."
          }
        },
        "song": {
"verse":"Verse","chorus":"Chorus","bridge":"Bridge","ending":"Ending",
          "sectionKinds": {
            "intro": "Intro",
            "verse": "Verse",
            "pre-chorus": "Build",
            "chorus": "Chorus",
            "bridge": "Bridge",
            "outro": "Outro"
          },
          "title": "Let it become a song.",
          "directionLocked": "Direction locked",
          "fromSketch": "From your sketch",
          "listenSource": "Hear the sketch",
          "hint": "Keep the character of this sketch. Build a whole song around it, with new music and a complete lyrical story.",
          "name": "Song title",
          "duration": "Length to aim for",
          "duration90": "1:30",
          "duration120": "2:00",
          "duration180": "3:00",
          "structure": "The shape of your song",
          "sections": "Song sections",
          "arrangement": "How this part should sound",
          "sectionLyrics": "Words to sing",
          "intentLabel": "Your arrangement",
          "instrumentalSection": "Leave empty for an instrumental passage.",
          "candidate": "A new arrangement to consider",
          "rearrange": "Try another arrangement",
          "applyPlan": "Use this arrangement",
          "keepPlan": "Keep my draft",
          "emptyTitle": "Give your idea a beginning, a lift, an ending.",
          "emptyHint": "AI will expand the sketch into complete lyrics and a section-by-section arrangement. You can edit every part before making music.",
          "lockedNotes": "The direction we are keeping",
          "invalidPlan": "This arrangement came back incomplete. Your draft is safe. Try arranging again.",
          "incompleteDraft": "Add a song title and sound notes for every section. At least four sections need three or more lines of lyrics.",
          "renderingTarget": "Making music: {{title}}",
          "generationTarget": "Your song: {{title}}",
          "durationHint": "Length is a generation budget. The song may end earlier; listen to the actual result.",
          "renderingHint": "Writing the audio takes longer than a sketch. You can cancel this render.",
          "arranging": "Arranging your song…",
          "arrange": "Expand into a whole song",
          "generate": "Generate the song",
          "rendering": "Making your song…",
          "stageLabel": "Creation stage",
          "exploreStage": "Explore sounds",
          "songStage": "Make a song",
          "replaceTitle": "Start from this recording?",
          "replaceHint": "This will replace your current song draft. Your recordings and original exploration won't be affected.",
          "replace": "Start this song",
          "start": "Make this a song",
          "resume": "Back to the arrangement",
          "startAnother": "Write another song from this take",
          "takeTitle": "{{title}} · Take {{number}}",
          "sketch": "Sketch",
          "longResult": "Longer recording",
          "shortResult": "Short result",
          "shortResultNotice": "This take came out at {{actual}}s (target: {{target}}s) and is saved as a short result. Your full arrangement is still here if you'd like to try again.",
          "readyNotice": "{{actual}}s of new music is ready. Listen through the transitions and ending before choosing your final version."
        },
        "studio": {
          "applyNext": "Use this direction",
          "applyTarget": "Next direction: {{title}}",
          "unappliedShort": "New idea, not applied yet. Choose a direction first.",
          "emptyPlayer": "Generate, then pick a recording on the right.",
          "title": "Give your curiosity a sound.",
          "subtitle": "A small idea. An unexpected way out.",
          "headerPurpose": "The music playground",
          "promptPlaceholder": "What if a midnight train sounded like a disco for ghosts?",
          "sparks": "Borrow a spark",
          "shuffle": "Collide ideas",
          "sparkMenuTitle": "Follow a little curiosity",
          "intentTitle": "Sound coordinates",
          "dragHint": "Left/right: energy · Up/down: surprise",
          "intentAria": "Creative intent: energy and surprise",
          "pointAria": "Energy {{energy}}, surprise {{surprise}}. Drag or use arrow keys.",
          "possibilities": "Three possible worlds",
          "beforeDirections": "See where it goes.",
          "beforeDirectionsHint": "One idea can open more than one door. Explore to find three different ways it could sound.",
          "noTheory": "No music theory. Just a little curiosity.",
          "lyricSketch": "A few words to sing",
          "appliedHint": "This direction is in your draft. Make it audible when you're ready.",
          "editDraft": "Sound notes & lyrics",
          "manualNotesHint": "Choose a direction, or use your own idea to start writing.",
          "exploringHint": "Finding three different ways into your idea…",
          "recordings": "Your sounds",
          "favoritesOnly": "Show favorites",
          "noFavorites": "Your favorites live here.",
          "noFavoritesHint": "Keep a sound close by tapping its heart.",
          "firstSound": "Something starts here.",
          "firstSoundHint": "Your recordings will collect here. Every experiment gets to stay.",
          "showAll": "Show all recordings",
          "compareIntro": "Tap A and B beside two recordings to compare.",
          "compareHint": "Switches at the current playback point, or starts from the beginning if the other recording is shorter.",
          "chooseCompare": "Choose a recording",
          "preferences": "Preferences",
          "connected": "Nimi connected",
          "newSession": "New exploration",
          "recordingNumber": "Recording {{number}}",
          "recordingCount_one": "{{count}} recording",
          "recordingCount_other": "{{count}} recordings"
        },
        "playground": {
          "wordmark": "overtone",
          "generationTarget": "Ready to generate: {{title}}",
          "ownDirection": "Your own direction",
          "keepDirection": "Keep the current direction",
          "waveformOnListen": "Listen to load",
          "musicRejected": "The music engine couldn't accept this input, but your draft is kept. Check your lyrics or choose a different music model using the Nimi button on the side.",
          "errorDetails": "Technical details",
          "energy": "Energy",
          "energyLow": "Weightless",
          "energyMid": "In motion",
          "energyHigh": "Full force",
          "surprise": "Surprise",
          "surpriseLow": "Familiar",
          "surpriseMid": "Curious",
          "surpriseHigh": "Out there",
          "explore": "Explore 3 directions",
          "exploring": "Imagining the possibilities…",
          "stopExploring": "Stop writing",
          "stopped": "Stop requested. Your draft is kept.",
          "useOwnIdea": "Use my words as the direction",
          "soundNotes": "Sound notes",
          "directions": "Musical directions",
          "ideasOnly": "AI ideas · not recordings",
          "lookInside": "Arrangement & lyrics",
          "invalidDirections": "AI didn't return three complete directions. Your draft is safe—please try again.",
          "replaceTitle": "Use these sound notes and lyrics?",
          "replaceMessage": "This replaces your current draft with this direction. Your recorded versions stay unchanged.",
          "replaceConfirm": "Use this draft",
          "whatIf": "What if…",
          "whatIfSource": "Another life for “{{title}}”",
          "reinterpretHint": "New music inspired by this take's words. The melody can change.",
          "needDirection": "Explore a direction, or open your sound notes to write freely.",
          "needLyrics": "Add lyrics, or choose an AI direction with a lyric sketch.",
          "invalidInput": "Check that your prompt and lyrics contain valid text and fit the music input limit.",
          "lyricsReady": "Draft ready",
          "lyricsNeeded": "Add words",
          "lyricsHint": "These are the words that will be sung.",
          "applyLyrics": "Use these new lyrics",
          "audition": "Listen",
          "playing": "Playing",
          "playTake": "Listen to {{title}}",
          "waitingAudio": "It's still quiet here.",
          "speed": "Playback speed",
          "loop": "Loop selection",
          "exportOriginal": "Show original audio file",
          "exportTrim": "Export trimmed WAV",
          "openExport": "Open the exported WAV location", "downloadExport": "Download exported WAV", "downloadOriginal": "Download original audio",
          "shareExport": "Save or share trimmed WAV…", "shareOriginal": "Save or share original audio…",
          "exportHintMobile": "Trimming saves a separate WAV on your Runtime. Choose an app in Android's share sheet to save or share a copy. Playback speed and volume do not change the export.",
          "trim": "Trim & export",
          "exportHint": "Trimming saves a separate WAV file, which you can open in its folder once saved. Playback speed and volume won't affect the exported audio.",
          "exportHintWeb": "Trimming saves a separate WAV file. You can download it once it is ready. Playback speed and volume do not change the exported audio.",
          "selectedRecording": "Now selected",
          "collision": "{{scene}}, with {{genre}} — {{twist}}.",
          "scenes": {
            "0": "The last train home",
            "1": "A jazz club on the moon",
            "2": "A laundromat at midnight",
            "3": "A robot's first heartbreak",
            "4": "A forest waking up",
            "5": "An empty amusement park"
          },
          "genres": {
            "0": "dusty trip-hop",
            "1": "warm chamber strings",
            "2": "sunlit disco",
            "3": "glitchy jazz",
            "4": "dreamy folk",
            "5": "slow-motion garage"
          },
          "twists": {
            "0": "the chorus feels like levitating",
            "1": "the drums sound like raindrops",
            "2": "it blooms from a whisper to a celebration",
            "3": "a music box carries the melody",
            "4": "it feels like a memory from the future",
            "5": "a gentle voice tells a very strange story"
          },
          "sparks": {
            "moon": {
              "name": "Jazz, but weightless",
              "detail": "A little swing. No gravity.",
              "prompt": "A tiny jazz club on the moon. Brushed drums drift out of time, a warm double bass floats underneath, and a close, tender voice sings about missing the Earth."
            },
            "rain": {
              "name": "Rain needs a dance floor",
              "detail": "Melancholy meets disco.",
              "prompt": "A rain-soaked city at 3 AM, but the puddles are a disco dance floor. Turn loneliness into a warm, bittersweet groove with a chorus that feels like the sun coming out."
            },
            "arcade": {
              "name": "The arcade fell in love",
              "detail": "8-bit heart. Human feelings.",
              "prompt": "Two old arcade machines fall in love after closing time. Fragile 8-bit melodies meet a human soul singer and a playful, slightly broken beat."
            }
          },
          "reinterpret": {
            "dream": {
              "name": "In a dream",
              "prompt": "Imagine this same emotional story as a weightless dream: slow, soft and beautifully strange, with a new arrangement."
            },
            "dance": {
              "name": "On the dance floor",
              "prompt": "Turn this same emotional story into a dance-floor moment with a strong groove, a surprising rhythmic hook and a new arrangement."
            },
            "stripped": {
              "name": "Just a whisper",
              "prompt": "Strip this emotional story back to an intimate voice and one unusual acoustic instrument. Leave space; create a new arrangement."
            }
          }
        },
        "setup": {
          "text": "Choose a text model with the Nimi button on the side to explore or arrange a song.",
          "music": "Choose a music model with the Nimi button on the side to render audio."
        },
        "language": {
          "ariaLabel": "Language",
          "english": "English",
          "chinese": "中文"
        },
        "scheme": {
          "ariaLabel": "Appearance",
          "light": "Light",
          "dark": "Dark"
        },
        "common": {
          "status": {
            "checking": "Checking…",
            "unavailable": "Unavailable"
          }
        },
        "workspace": {
          "composeAria": "Compose",
          "takesAria": "Takes",
          "runtimeUnavailableTitle": "Runtime unavailable",
          "runtimeUnavailableFallback": "Could not reach the Nimi runtime. Make sure Nimi is running and try again.",
          "retryRuntimeCheck": "Retry connection",
          "discardProject": "Discard project",
          "discardTitle": "Start a new exploration?",
          "restartTitle": "Replace this project?",
          "discardMessage": "This removes the saved brief, lyrics and take references from this device.",
          "discardAndRestart": "Discard and start new",
          "keepProject": "Keep project"
        },
        "brief": {
          "ideaLabel": "Idea",
          "fields": {
            "title": "Title",
            "genre": "Genre",
            "mood": "Mood",
            "tempo": "Tempo",
            "description": "Description"
          }
        },
        "lyrics": {
          "title": "Lyrics",
          "writing": "Writing...",
          "generate": "Generate Lyrics",
          "regenerate": "Regenerate Lyrics",
          "placeholder": "Write or paste lyrics here. Manual edits always win over regenerated text."
        },
        "generate": {
          "budgetHint": "This model recommends a {{seconds}} second limit. Actual audio length is measured after generation.",
          "modelChoosesDuration": "Leave this empty to let the model choose the duration.",
          "modelLengthPreview": "Generate preview",
          "lyricsUnsupported": "This model only accepts a description. Clear the separate lyrics before submitting, or switch to a model that supports lyrics.",
          "styleTags": "Style tags",
          "stylePlaceholder": "indie, dreamy, acoustic",
          "cancel": "Cancel generation",
          "cancelRequested": "Cancellation requested. Completed music remains recoverable.",
          "cancelConfirmed": "The Runtime confirmed that generation stopped.",
          "cancelCompleted": "The music had already completed. You can recover it from the original task.",
          "cancelUnconfirmed": "The stop is not confirmed. Check the original task before submitting again.",
          "submit": "Generate a sketch",
          "submitting": "Generating...",
          "takeTitle": "{{title}} - Take {{number}}",
          "invalidStatus": "Runtime returned an unknown job state. Cancellation was requested."
        },
        "takes": {
          "exitCompare": "Exit Compare",
          "compareTitle": "A/B Compare",
          "setCompareA": "Set as compare A",
          "setCompareB": "Set as compare B",
          "moreActions": "Take actions",
          "generating": "Generating...",
          "fromParent": "from {{title}}",
          "favoriteActive": "★ Favorite",
          "favoriteInactive": "☆ Favorite",
          "rename": "Rename",
          "save": "Save",
          "cancel": "Cancel",
          "discard": "Discard"
        },
        "player": {
          "play": "Play",
          "seekWaveform": "Seek through the selected recording",
          "seekRecording": "Seek through {{title}}",
          "recordingWaveform": "Waveform of {{title}}",
          "shortcuts": "Shortcuts outside controls: Space plays or pauses; ←/→ seeks 5 seconds, Shift + ←/→ seeks 15 seconds. Ctrl/Cmd + N starts a new exploration; Escape exits compare.",
          "pause": "Pause",
          "loadingAudio": "Loading audio…",
          "audioUnavailable": "Audio unavailable: {{message}}",
          "loadTimeout": "Audio loading timed out. Try loading this recording again.",
          "retryAudio": "Retry audio",
          "trimStartAria": "Trim start (s)",
          "clearTrim": "Clear trim",
          "trimEndAria": "Trim end (s)",
          "volumeAria": "Volume",
          "invalidTrim": "Invalid trim"
        },
        "host": {
          "checking": "Checking the Nimi connection",
          "actionRequired": "Action required",
          "unavailable": "Nimi connection unavailable",
          "fallback": "Make sure Nimi is running, then retry the connection.",
          "retry": "Retry Nimi connection",
          "offlineTier": "Offline tier: {{tier}}",
          "reasons": {
            "local-development-registration-required": "Start this development project through Nimi Desktop's official launcher.",
            "local-development-session-revoked": "Nimi access for this App is unavailable. Retry when access is restored.",
            "local-development-project-changed": "The project identity differs from its current registration. Restore the registered identity and restart."
          }
        },
        "runtime": {
          "status": {
            "queued": "Queued by runtime",
            "running": "Generating audio",
            "completed": "Completed",
            "timeout": "Timed out",
            "canceled": "Canceled",
            "failed": "Failed"
          }
        },
        "text": {
          "cancel": "Stop writing",
          "canceled": "Stop requested. Your draft is kept.",
          "timeout": "Writing timed out and a stop request was sent. Your draft is safe—try again whenever you're ready.",
          "incomplete": "Writing stopped before a complete response arrived. Your draft is kept—please try again."
        },
        "storage": {
          "nearCapacity": "This exploration is approaching its document limit. Export the recordings you want to keep, then start a new exploration. Storage cleanup does not shrink the current exploration.",
          "cleanup": "Clean up storage",
          "cleanupTitle": "Remove data from replaced explorations?",
          "cleanupHint": "Permanently delete replaced explorations along with their recordings and scores. Your current exploration, pending recovery work, shared assets, and exported audio will be kept. This does not stop Runtime tasks.",
          "cleaned": "Removed {{count}} unused files.",
          "cleanupFailed": "Storage cleanup did not finish",
          "cleanupFailedHint": "The current exploration and recovery data are kept. Retry cleanup when no recording operation is running.",
          "retryCleanup": "Retry cleanup",
          "loadFailedTitle": "This project could not be opened",
          "loadFailedHint": "Your saved project was kept. Retry opening it before creating new work.",
          "retryLoad": "Retry opening",
          "failedTitle": "This draft could not be saved",
          "failedHint": "Your latest edits and recording references are only in this window. Retry saving before closing it.",
          "retry": "Retry saving"
        },
        "recovery": {
          "failedAfterGeneration": "Your music was generated but could not be loaded. Use Recover audio in Your sounds; no new generation is needed.",
          "title": "Recover this music task",
          "forget": "Remove recovery entry",
          "hint": "Check the original task and save its available result without starting a new generation.",
          "restore": "Recover audio",
          "loading": "Loading this result…",
          "failed": "This result could not be loaded. Retry loading the same music."
        }
      }
    }
  },
  "zh": {
    "translation": {
      "Overtone": {
        "session": { "offlineDraft": "未保存的改动仍留在当前页。重连后请重试保存；退出账号或关闭页面会清除这些改动。" },
        "transcription": {
          "title": "从录音提取乐谱", "intro": "从录音中提取可编辑的乐谱草稿。音符与和弦由模型估算，歌词需另行填写。改编前请先对照原曲核实。",
          "source": "当前录音：{{title}}", "selectRecording": "请先选中一段已保存的录音。",
          "configure": "用侧边的 Nimi 按钮选择支持输出 ABC 乐谱的转谱模型。",
          "part": "提取内容", "parts": { "vocal-melody": "人声旋律", "lead-sheet": "旋律与和弦", "full-arrangement": "完整编配" },
          "range": "录音范围", "full": "整段录音", "selection": "指定时间范围", "start": "起点（秒，留空从头开始）", "end": "终点（秒，留空直到结尾）",
          "run": "提取乐谱草稿", "saved": "已保存乐谱与可用的音乐时间线，原始录音保持不变。",
          "failed": "未能完成转谱或保存乐谱，原始录音保持不变。", "stopped": "已请求停止。可以从恢复记录查询原任务。",
          "canceling": "正在停止……音频准备可能还需最多一分钟。", "abandon": "放弃准备", "cancel": "取消任务",
          "stages": { "preparing": "正在准备录音…", "recovering": "正在查询原任务…", "pending": "正在等待模型…", "running": "正在估算音符与和弦…", "saving": "正在保存完整转谱结果…" },
          "estimate": "转谱估算结果", "completeness": { "unknown": "模型未说明转谱是否完整", "complete": "已完整处理，音符准确度仍需核对", "truncated": "转谱估算结果已被截断" },
          "openScore": "检查并编辑乐谱", "listenSource": "听原始录音", "recovery": "读取原转谱任务并保存结果，不会重新运行模型。如果中断时尚未成功创建任务，请先移除此恢复项，再重新发起转谱。",
          "restore": "查询原任务"
        },
        "voiceConvert": {
          "title": "换声",
          "shortLabel": "换声",
          "intro": "将源人声转换为另一段录音中的目标音色，并与你指定的伴奏混音。源人声、声音参考与伴奏作为三项独立输入，原有录音均不会被改动。",
          "configure": "用侧边的 Nimi 按钮选择换声模型。",
          "source": "源人声", "choose": "选择一段录音",
          "range": "人声范围", "targetRange": "声音参考范围", "full": "整段录音", "selection": "指定时间范围",
          "start": "起点（秒，留空从头开始）", "end": "终点（秒，留空直到结尾）",
          "targetStart": "参考起点（秒，留空从头开始）", "targetEnd": "参考终点（秒，留空直到结尾）",
          "rangeInvalid": "人声范围的起点必须早于终点，并且不能超出录音长度。",
          "targetRangeInvalid": "声音参考范围的起点必须早于终点，并且不能超出参考录音长度。",
          "reference": "声音参考录音",
          "referenceHint": "目标声音来自项目中的另一段录音。源人声保留原有的旋律、歌词与节奏。",
          "accompaniment": "要保留的伴奏", "accompanimentHint": "这段伴奏本身不会被修改，将原样铺在换声后的人声下方。",
          "semitone": "移调（半音，-12 到 12）",
          "semitoneHint": "留空或填 0 表示保持原调。不会自动估计调性。",
          "semitoneInvalid": "请填写范围内的整数半音值，或留空以保持原调。",
          "run": "开始换声",
          "stages": {
            "preparing": "正在准备三项输入音频…", "recovering": "正在查询原任务…", "pending": "正在等待模型…",
            "running": "正在换声…", "deriving": "正在准备混音域…", "mixing": "正在把人声与保留的伴奏混音…",
            "saving": "正在保存新版本…"
          },
          "abandon": "放弃准备", "cancel": "取消任务",
          "canceling": "正在停止……音频准备可能还需最多一分钟。",
          "stopped": "已请求停止。原始录音仍可播放，可以从恢复记录查询原任务。",
          "failed": "未能完成换声或保存结果，原有录音保持不变。",
          "saved": "已保存为新版本。尾部：{{relation}}，{{deltaMs}} 毫秒。源人声与保留的伴奏没有改变。",
          "mixPeak": "混音峰值 {{peak}}，未超出满幅。",
          "mixPeakOver": "混音峰值 {{peak}} 超出满幅（1.000）。浮点 WAV 原样保存这些样本；播放或转换为定点音频时会被削波。",
          "lengthRelation": { "EXACT": "长度完全一致", "MODEL_FRAME_ROUNDING": "模型帧对齐取整" },
          "tailFacts": "尾部：{{relation}}，{{deltaMs}} 毫秒",
          "mixFacts": "混音域 {{rate}} Hz · {{channels}} 声道 · 对齐到最长轨道",
          "retainedFacts": "保留的伴奏：{{title}}",
          "recovery": "读取原换声任务并保存结果，不会重新运行模型。如果中断时尚未成功创建任务，请先移除此恢复项，再重新发起换声。",
          "restore": "查询原任务",
          "takeTitle": "{{title}} · 换声 {{number}}", "mixTakeTitle": "{{title}} · 混音 {{number}}",
          "tracks": "换声音轨", "trackVocal": "换声人声", "trackAccompaniment": "保留的伴奏", "trackMix": "混音", "trackDiscarded": "已丢弃，无法试听",
          "exportTrack": "导出 WAV",
          "placementFacts": "人声放置在混音域第 {{start}} 帧（{{rate}} Hz）"
        },
        "separation": {
          "title": "分离人声与背景",
          "shortLabel": "分离",
          "intro": "将录音拆分为人声与背景。若所选配置支持，还可以分离乐器声部。原录音不会被改动。",
          "configure": "用侧边的 Nimi 按钮选择音频分离模型。",
          "source": "要分离的录音", "choose": "选择一段录音",
          "range": "分离范围", "full": "整段录音", "selection": "指定时间范围",
          "start": "起点（秒，留空从头开始）", "end": "终点（秒，留空直到结尾）",
          "instrumentParts": "乐器声部", "instrumentPartsHint": "选定实现支持时，同时返回鼓、贝斯与其他声部。",
          "instrumentPartsNo": "仅分离人声与背景", "instrumentPartsYes": "同时分离乐器声部",
          "run": "分离这段录音",
          "stages": { "preparing": "正在准备录音…", "recovering": "正在查询原任务…", "pending": "正在等待模型…", "running": "正在分离声部…", "saving": "正在保存声部…" },
          "abandon": "放弃准备", "cancel": "取消任务",
          "canceling": "正在停止……音频准备可能还需最多一分钟。",
          "stopped": "已请求停止。原始录音仍可播放，可以从恢复记录查询原任务。",
          "failed": "未能完成分离或保存声部，原有录音保持不变。",
          "saved": "已把 {{count}} 个声部保存为新版本。源录音没有改变。",
          "takeTitle": "{{title}} · 分离", "stemTitle": "{{title}} · {{stem}} {{number}}",
          "stems": { "vocals": "人声", "background": "背景", "drums": "鼓", "bass": "贝斯", "other": "其他" },
          "stemFacts": "分离声部：{{stem}} · 源录音 {{start}}–{{end}} 秒",
          "recovery": "读取原分离任务并保存结果，不会重新运行模型。",
          "recoveryMissingJob": "这条记录没有捕获到任务，无法恢复。请先移除它，再明确发起分离。",
          "restore": "查询原任务",
        },
        "recording": {
          "import": "导入歌曲或录音", "hint": "MP3、WAV 或 FLAC · 最长10分钟、最大512 MiB。保留原文件与可编辑的音频副本。",
          "imported": "导入录音", "localRender": "本地混音", "abandon": "放弃导入",
          "abandoning": "正在放弃导入，音频准备可能还需最多一分钟。",
          "failed": "未能导入这份录音，设备上的原文件不受影响。",
          "stages": { "copying": "正在保存原文件…", "preparing": "正在准备音频…", "checking": "正在检查音频并建立波形…", "saving": "正在把录音保存到项目…" }
        },
        "score": {
          "title": "乐谱与改编",
          "intro": "从一份乐谱出发，试着改动旋律并生成新的录音。原谱会始终保留。",
          "import": "导入 ABC 或 MIDI",
          "chooseScore": "选择乐谱",
          "untitled": "未命名乐谱",
          "loading": "正在打开已保存的乐谱…",
          "truncated": "这份生成计划曾被截断。作为完整乐谱使用前，请先检查。",
          "useScore": "使用这份乐谱生成",
          "usingScore": "已选作下一次生成的乐谱",
          "options": "更多创作设置",
          "seed": "随机种子（可选，0–4294967295）",
          "seedInvalid": "请填写当前配置支持范围内的整数种子，或留空。",
          "clearCondition": "改回仅用文字创作",
          "reveal": "打开已保存的乐谱文件位置", "download": "下载已保存的乐谱", "share": "保存或分享乐谱…",
          "regenerationHint": "按谱生成会创作全新的音频，不会保留原有伴奏或所选范围之外的音频采样。",
          "voice": "旋律声部或音轨",
          "deriveHint": "选择一条旋律声部创建可编辑副本，其余声部仍保留在原谱中。保存副本即表示接受下方列出的调整。",
          "derive": "制作可编辑的旋律副本",
          "melodyVoice": "旋律",
          "track": "音轨 {{number}}",
          "source": "ABC 源码（高级）",
          "saveSource": "将源码另存为新乐谱",
          "editTitle": "编辑旋律",
          "hearBefore": "试听修改前",
          "hearAfter": "试听修改后",
          "stop": "停止试听",
          "undo": "撤销",
          "synthHint": "用本地合成音试听当前可见的拍数范围，不是 AI 演唱，也不代表最终伴奏效果。",
          "previousPhrase": "上一段",
          "nextPhrase": "下一段",
          "selectPhrase": "选择这段",
          "beatWindow": "第 {{from}}–{{to}} 拍",
          "melodyRoll": "可编辑的旋律音符",
          "noteLabel": "{{pitch}}，第 {{beat}} 拍，时值 {{duration}} 拍",
          "rest": "休止",
          "keyboardHint": "点击选择音符，Shift 加选；上下键升降一个半音。连音线相连的音符会一起选中。",
          "selectedCount": "已选 {{count}} 个",
          "lower": "降低半音",
          "raise": "升高半音",
          "onset": "起点（第一拍为 1）",
          "duration": "时值（拍）",
          "chord": "此处和弦",
          "section": "此处段落名称",
          "applyNote": "应用时值与标记",
          "tempo": "速度（每分钟四分音符数）",
          "key": "移调到",
          "applyScore": "应用速度与调性",
          "keyHint": "填写如 D、Bb 或 Am。保持原来的大小调，音符与和弦根音一起移调。",
          "editRejected": "此次修改会导致时值无效、音符重叠或连音线不匹配，已保留上一次的有效旋律。",
          "saveCopy": "把这条旋律保存为新乐谱",
          "unavailable": "暂时无法完成这项乐谱操作。原谱仍在，请查看详情或选择另一条旋律声部。",
          "configurationNeeded": "用侧边的 Nimi 按钮选择支持这份乐谱的音乐模型。",
          "convertToAbc": "当前模型支持 ABC。可以把这份 MIDI 制作成可编辑的旋律副本并另存为 ABC，或更换音乐模型。",
          "convertToMidi": "当前模型支持 MIDI。可以在下方查看这份 ABC 转换为 MIDI 后的变化，或更换音乐模型。",
          "modelSizeLimit": "这份乐谱超过当前模型的大小限制。请选用更小的乐谱或更换音乐模型。",
          "budget": "生成时长预算",
          "seconds": "{{count}} 秒",
          "viewParent": "查看来源乐谱",
          "generationTarget": "使用「{{title}}」生成 · 预算 {{seconds}} 秒",
          "generate": "按乐谱生成",
          "budgetLimit": "已达到生成时长预算，歌曲可能尚未结束。",
          "openGenerated": "打开生成计划谱",
          "openInput": "查看使用的乐谱",
          "convertMidi": "查看转换为 MIDI 的变化",
          "conversionReview": "MIDI 转换确认",
          "midiConversionHint": "将可播放的音符声部保存为单独的 MIDI。这不会生成录音，也不保留全部记谱信息。",
          "acceptMidi": "接受这些变化，保存 MIDI 副本",
          "cancelConversion": "只保留原谱",
          "originalNotation": "保留的原始乐谱",
          "origins": {
            "generated-plan": "生成计划",
            "transcription-estimate": "转写估计",
            "imported": "导入",
            "author-edit": "作者修订",
            "explicit-conversion": "转换副本"
          },
          "losses": {
            "omitted-voices": "副本只包含所选声部，完整原谱仍会保留。",
            "omitted-tracks": "副本不包含其他 MIDI 音轨。",
            "midi-no-chord-symbols": "不从 MIDI 恢复和弦文字标记。",
            "midi-controllers": "副本不保留控制器与弯音。",
            "midi-dynamics": "这份旋律谱不保留 MIDI 中的力度变化。",
            "quantization": "音符位置和时值会量化到最近的十六分音符格点。",
            "tempo-changes": "所有速度变化将统一简化为起始速度。",
            "key-changes": "所有调号变化将统一简化为起始调号。",
            "implicit-tempo": "原文件没有起始速度；副本采用每分钟 120 个四分音符。",
            "implicit-meter": "原文件没有起始拍号；副本采用 4/4 拍。",
            "tempo-rounded": "起始速度已取整。",
            "abc-labels": "不保留 ABC 注释和段落文字标记。",
            "abc-meter-changes": "MIDI 元信息只写入起始拍号。",
            "abc-tempo-changes": "MIDI 只写入起始速度；后续速度变化转为音符间距变化。",
            "abc-key-changes": "MIDI 元信息只写入起始调号。"
          },
          "errors": {
            "OVERTONE_ABC_INVALID": "ABC 中存在记谱错误。请修正源码后再导入或保存。",
            "OVERTONE_SCORE_TOO_LARGE": "请选择非空且不超过 1 MiB 的乐谱文件。",
            "OVERTONE_SCORE_FORMAT_UNSUPPORTED": "请选择 ABC 或 MIDI 乐谱文件。",
            "OVERTONE_MIDI_EMPTY": "这份 MIDI 文件中没有含音符的音轨。",
            "score-midi-polyphony": "这条音轨含有同时发声的音符，请选择单旋律音轨。系统未自动删减任何音符。",
            "score-repeat-unsupported": "当前编辑器不会自动展开反复记号。请保留原谱，或先在源码中手动展开。",
            "score-key-mode-change": "移调需保持原有的大小调不变，请选择同一调式的其他调。",
            "score-overlap": "新位置与其他音符重叠。请先缩短或移动音符。",
            "score-tie-invalid": "延音线必须连接相邻且同音高的音符。",
            "score-note-invalid": "时值须为正数，且音高需在 MIDI 0–127 范围内。",
            "score-number-invalid": "请输入拍数，如 2、1.5 或 3/2。",
            "score-syntax-unsupported": "这份乐谱含有当前结构化编辑器不支持的记谱形式，完整源码已保留。"
          }
        },
        "song": {
"verse":"主歌","chorus":"副歌","bridge":"桥段","ending":"结尾",
          "sectionKinds": {
            "intro": "前奏",
            "verse": "主歌",
            "pre-chorus": "预副歌",
            "chorus": "副歌",
            "bridge": "桥段",
            "outro": "尾声"
          },
          "title": "让它，成为一首歌。",
          "directionLocked": "方向已锁定",
          "fromSketch": "从这段灵感开始",
          "listenSource": "对照试听",
          "hint": "沿着这段试听的风格，写出一首有起伏、有结尾的新歌。旋律会重新创作。",
          "name": "歌名",
          "duration": "期待的长度",
          "duration90": "1 分半",
          "duration120": "2 分钟",
          "duration180": "3 分钟",
          "structure": "这首歌，怎样展开",
          "sections": "歌曲段落",
          "arrangement": "这一段，怎样响起",
          "sectionLyrics": "这一段，唱什么",
          "intentLabel": "编排意图",
          "instrumentalSection": "留空，让乐器在这里说话。",
          "candidate": "另一种编排，先看看",
          "rearrange": "试试另一种编排",
          "applyPlan": "采用这版编排",
          "keepPlan": "保留我的草稿",
          "emptyTitle": "给灵感一个开场，一次跃起，一个结尾。",
          "emptyHint": "AI 会把试听中的意象展开成完整歌词和逐段编排。生成音乐之前，每一段都可以改。",
          "lockedNotes": "保留的声音方向",
          "invalidPlan": "这次编排还不完整。草稿已保留，可以重新展开。",
          "incompleteDraft": "请补全歌名与各段的编排意图，且至少四个段落需各填三行或更多歌词。",
          "renderingTarget": "正在创作：{{title}}",
          "generationTarget": "准备成曲：{{title}}",
          "durationHint": "时长是生成目标，歌曲可能提前结束。最终以实际音频为准。",
          "renderingHint": "生成完整音频耗时比试听更长，你可以请求取消本次生成。",
          "arranging": "正在展开整首歌…",
          "arrange": "展开完整编排",
          "generate": "生成完整歌曲",
          "rendering": "正在生成歌曲…",
          "stageLabel": "创作阶段",
          "exploreStage": "探索声音",
          "songStage": "完成作品",
          "replaceTitle": "从这段录音重新开始？",
          "replaceHint": "这会替换当前的成曲编排草稿。已有录音和原来的探索都会保留。",
          "replace": "开始这首歌",
          "start": "完成这首歌",
          "resume": "返回这首歌的编排",
          "startAnother": "从这段录音另写一首",
          "takeTitle": "{{title}} · 第 {{number}} 版",
          "sketch": "短试听",
          "longResult": "较长录音",
          "shortResult": "短版结果",
          "shortResultNotice": "目标 {{target}} 秒，这次实际生成 {{actual}} 秒，已保留为短版结果。完整编排仍在，可以再生成一次。",
          "readyNotice": "已生成 {{actual}} 秒的新音乐。听听段落衔接和结尾，再选定你的成曲版本。"
        },
        "studio": {
          "applyNext": "采用这个方向",
          "applyTarget": "准备采用：{{title}}",
          "unappliedShort": "新灵感还没应用，先选一个方向。",
          "emptyPlayer": "生成后，在右侧选一段来听。",
          "title": "给好奇心，一个声音。",
          "subtitle": "一个小念头，一次意料之外。",
          "headerPurpose": "音乐游乐场",
          "promptPlaceholder": "如果午夜列车，是一场给幽灵开的迪斯科？",
          "sparks": "借点灵感",
          "shuffle": "碰撞一下",
          "sparkMenuTitle": "跟着一点好奇心走",
          "intentTitle": "声音坐标",
          "dragHint": "左右是能量，上下是意外",
          "intentAria": "创作意图：能量与意外感",
          "pointAria": "能量 {{energy}}，意外感 {{surprise}}。可拖动或用方向键调整。",
          "possibilities": "三种可能的世界",
          "beforeDirections": "看看，它会去哪里。",
          "beforeDirectionsHint": "一个念头，可以打开不止一扇门。探索一下，找到它可能变成的三种声音。",
          "noTheory": "不用懂乐理。好奇就好。",
          "lyricSketch": "几句可以唱出的词",
          "appliedHint": "这个方向已放进草稿。准备好了，就让它发声。",
          "editDraft": "声音笔记与歌词",
          "manualNotesHint": "先选一个方向，或直接使用你的灵感，开始写下声音。",
          "exploringHint": "正在为这个念头，寻找三条不同的路……",
          "recordings": "留下的声音",
          "favoritesOnly": "只看收藏",
          "noFavorites": "喜欢的声音，留在这里。",
          "noFavoritesHint": "点亮录音旁的心形，就能随时找到它。",
          "firstSound": "第一段声音，就从这里开始。",
          "firstSoundHint": "生成的音乐会留在这里。每一次尝试，都值得留下。",
          "showAll": "显示全部录音",
          "compareIntro": "在两段录音旁点 A、B，听听它们的不同。",
          "compareHint": "切换时会从当前进度继续播放；若目标录音较短，则从头播放。",
          "chooseCompare": "选择一段录音",
          "preferences": "偏好设置",
          "connected": "Nimi 已连接",
          "newSession": "新的探索",
          "recordingNumber": "录音 {{number}}",
          "recordingCount_one": "{{count}} 段录音",
          "recordingCount_other": "{{count}} 段录音"
        },
        "playground": {
          "wordmark": "overtone",
          "generationTarget": "这次生成：{{title}}",
          "ownDirection": "你的自由创作",
          "keepDirection": "沿用当前方向",
          "waveformOnListen": "点击试听后载入",
          "musicRejected": "当前音乐引擎无法接受这组创作输入。草稿已保留。请检查歌词，或用侧边的 Nimi 按钮更换音乐模型。",
          "errorDetails": "查看错误详情",
          "energy": "能量",
          "energyLow": "轻得失重",
          "energyMid": "慢慢涌动",
          "energyHigh": "全力释放",
          "surprise": "意外感",
          "surpriseLow": "熟悉的美好",
          "surpriseMid": "有点好奇",
          "surpriseHigh": "大胆出走",
          "explore": "探索三种可能",
          "exploring": "正在想象不同的声音……",
          "stopExploring": "停止创作",
          "stopped": "已请求停止创作，草稿已保留。",
          "useOwnIdea": "直接用我的文字作为方向",
          "soundNotes": "声音笔记",
          "directions": "音乐方向",
          "ideasOnly": "AI 提案 · 尚未录音",
          "lookInside": "看看编曲与歌词",
          "invalidDirections": "AI 没有返回三个完整的方向。草稿已保留，请再试一次。",
          "replaceTitle": "使用这份声音笔记和歌词？",
          "replaceMessage": "当前草稿将被这个方向替换，已经生成的音乐版本都会保留。",
          "replaceConfirm": "使用这份草稿",
          "whatIf": "如果，换一个世界……",
          "whatIfSource": "给「{{title}}」另一种可能",
          "reinterpretHint": "从这个版本的文字重新创作，旋律可能改变。",
          "needDirection": "先探索一个方向，或打开声音笔记自由创作。",
          "needLyrics": "写几句歌词，或选择一个带歌词草稿的 AI 方向。",
          "invalidInput": "请检查提示词和歌词是否包含有效文字，且未超过音乐输入的长度限制。",
          "lyricsReady": "草稿已就位",
          "lyricsNeeded": "添几句词",
          "lyricsHint": "这些是音乐里将要唱出的文字。",
          "applyLyrics": "使用这份新歌词",
          "audition": "试听",
          "playing": "正在播放",
          "playTake": "试听 {{title}}",
          "waitingAudio": "这里还安静着。",
          "speed": "试听速度",
          "loop": "循环播放选段",
          "exportOriginal": "打开原音频文件位置",
          "exportTrim": "导出裁剪 WAV",
          "openExport": "打开已导出 WAV 的位置", "downloadExport": "下载已导出的 WAV", "downloadOriginal": "下载原音频",
          "shareExport": "保存或分享裁剪 WAV…", "shareOriginal": "保存或分享原音频…",
          "exportHintMobile": "裁剪结果另存为 Runtime 上的独立 WAV。可在 Android 分享面板选择接收应用来保存或分享副本。试听速度与音量不影响导出结果。",
          "trim": "裁剪与导出",
          "exportHint": "裁剪结果将另存为独立 WAV 文件，完成后可打开文件位置。试听速度与音量不影响导出的音频样本。",
          "exportHintWeb": "裁剪结果将另存为独立 WAV 文件，完成后可下载。试听速度与音量不影响导出的音频样本。",
          "selectedRecording": "当前选择",
          "collision": "{{scene}}，配上{{genre}}——{{twist}}。",
          "scenes": {
            "0": "最后一班回家的列车",
            "1": "月球上的爵士酒吧",
            "2": "午夜的自助洗衣店",
            "3": "机器人第一次失恋",
            "4": "一座刚刚醒来的森林",
            "5": "空无一人的游乐园"
          },
          "genres": {
            "0": "带灰尘质感的 trip-hop",
            "1": "温暖的室内弦乐",
            "2": "晒着太阳的迪斯科",
            "3": "断断续续的电子爵士",
            "4": "像梦一样的民谣",
            "5": "慢动作的车库舞曲"
          },
          "twists": {
            "0": "副歌像突然失去重力",
            "1": "鼓点听起来像雨滴",
            "2": "从耳语慢慢长成一场庆祝",
            "3": "让八音盒带着旋律走",
            "4": "像一段来自未来的回忆",
            "5": "用温柔的声音讲一个奇怪的故事"
          },
          "sparks": {
            "moon": {
              "name": "爵士，暂时失重",
              "detail": "有一点摇摆，没有重力。",
              "prompt": "月球上一间小小的爵士酒吧。刷鼓在失重中飘荡，温暖的低音提琴缓缓浮动，贴近耳边的温柔人声唱着对地球的想念。"
            },
            "rain": {
              "name": "给雨天一个舞池",
              "detail": "让忧郁，遇见迪斯科。",
              "prompt": "凌晨三点的雨城，水洼却成了迪斯科舞池。用温暖、酸甜的律动把孤独变成可以跳舞的东西，副歌像太阳突然探出头。"
            },
            "arcade": {
              "name": "街机也会谈恋爱",
              "detail": "八位元的心，人类的情绪。",
              "prompt": "打烊后，两台老街机偷偷相爱。让脆弱的八位元旋律遇见有血有肉的灵魂歌手，鼓点顽皮、略微失灵，唱一首笨拙又真诚的情歌。"
            }
          },
          "reinterpret": {
            "dream": {
              "name": "如果在梦里",
              "prompt": "把同一个情感故事放进失重的梦里，重新编曲：缓慢、柔软、奇妙，有意想不到的音色。"
            },
            "dance": {
              "name": "如果在舞池",
              "prompt": "把同一个情感故事变成舞池中的瞬间，重新编曲：强烈的律动、意外的节奏钩子和令人想动起来的副歌。"
            },
            "stripped": {
              "name": "如果只剩耳语",
              "prompt": "把同一个情感故事简化成贴耳的人声和一种出人意料的原声乐器，重新编曲，给沉默留空间。"
            }
          }
        },
        "setup": {
          "text": "用侧边的 Nimi 按钮选择文字模型，再探索灵感或编排段落。",
          "music": "用侧边的 Nimi 按钮选择音乐模型，再生成音频。"
        },
        "language": {
          "ariaLabel": "语言",
          "english": "English",
          "chinese": "中文"
        },
        "scheme": {
          "ariaLabel": "外观",
          "light": "浅色",
          "dark": "深色"
        },
        "common": {
          "status": {
            "checking": "检查中…",
            "unavailable": "不可用"
          }
        },
        "workspace": {
          "composeAria": "创作",
          "takesAria": "版本",
          "runtimeUnavailableTitle": "Runtime 不可用",
          "runtimeUnavailableFallback": "无法连接 Nimi Runtime 守护进程。",
          "retryRuntimeCheck": "重新检查 Runtime",
          "discardProject": "丢弃项目",
          "discardTitle": "开始一场新的探索？",
          "restartTitle": "替换当前项目？",
          "discardMessage": "这会从本机移除已保存的简报、歌词和版本引用。",
          "discardAndRestart": "丢弃并新建",
          "keepProject": "保留项目"
        },
        "brief": {
          "ideaLabel": "想法",
          "fields": {
            "title": "标题",
            "genre": "曲风",
            "mood": "情绪",
            "tempo": "速度",
            "description": "描述"
          }
        },
        "lyrics": {
          "title": "歌词",
          "writing": "写作中…",
          "generate": "生成歌词",
          "regenerate": "重新生成歌词",
          "placeholder": "在这里输入或粘贴歌词。你手动修改的内容会优先保留，不会被重新生成的内容覆盖。"
        },
        "generate": {
          "budgetHint": "模型建议将时长预算上限设为 {{seconds}} 秒；生成后将显示实际音频时长。",
          "modelChoosesDuration": "留空时，由模型决定音频时长。",
          "modelLengthPreview": "生成试听",
          "lyricsUnsupported": "当前模型仅接受描述。请清空这次提交的独立歌词，或选择支持歌词的模型。",
          "styleTags": "风格标签",
          "stylePlaceholder": "indie, dreamy, acoustic",
          "cancel": "取消生成",
          "cancelRequested": "已请求停止。若音乐已经完成，仍可从原任务恢复。",
          "cancelConfirmed": "Runtime 已确认生成停止。",
          "cancelCompleted": "音乐已完成，可以从原任务恢复。",
          "cancelUnconfirmed": "停止尚未确认。再次提交前，请先查询原任务。",
          "submit": "生成短试听",
          "submitting": "生成中…",
          "takeTitle": "{{title}} - 版本 {{number}}",
          "invalidStatus": "Runtime 返回了无法识别的任务状态，已请求取消。"
        },
        "takes": {
          "exitCompare": "退出对比",
          "compareTitle": "A/B 对比",
          "setCompareA": "设为对比 A",
          "setCompareB": "设为对比 B",
          "moreActions": "版本操作",
          "generating": "生成中…",
          "fromParent": "来自 {{title}}",
          "favoriteActive": "★ 已收藏",
          "favoriteInactive": "☆ 收藏",
          "rename": "重命名",
          "save": "保存",
          "cancel": "取消",
          "discard": "丢弃"
        },
        "player": {
          "play": "播放",
          "seekWaveform": "调整当前录音的播放位置",
          "seekRecording": "调整「{{title}}」的播放进度",
          "recordingWaveform": "「{{title}}」的波形",
          "shortcuts": "控件外快捷键：空格播放或暂停，←/→ 跳转 5 秒，Shift + ←/→ 跳转 15 秒。Ctrl/Cmd + N 开始新探索，Escape 退出对比。",
          "pause": "暂停",
          "loadingAudio": "加载音频…",
          "audioUnavailable": "音频暂不可用：{{message}}",
          "loadTimeout": "音频加载超时，请重试。",
          "retryAudio": "重新加载音频",
          "trimStartAria": "裁剪起点（秒）",
          "clearTrim": "清除裁剪",
          "trimEndAria": "裁剪终点（秒）",
          "volumeAria": "音量",
          "invalidTrim": "裁剪无效"
        },
        "host": {
          "checking": "正在检查 Nimi 连接",
          "actionRequired": "需要处理",
          "unavailable": "Nimi 连接暂不可用",
          "fallback": "请确认 Nimi 正在运行，然后重试连接。",
          "retry": "重新连接 Nimi",
          "offlineTier": "离线级别：{{tier}}",
          "reasons": {
            "local-development-registration-required": "请通过 Nimi Desktop 的正式启动器运行这个开发项目。",
            "local-development-session-revoked": "这个应用的 Nimi 访问暂不可用，请在访问恢复后重试。",
            "local-development-project-changed": "项目标识与当前注册信息不一致，请恢复注册时的标识后重新启动。"
          }
        },
        "runtime": {
          "status": {
            "queued": "已在 Runtime 中排队",
            "running": "正在生成音频",
            "completed": "已完成",
            "timeout": "已超时",
            "canceled": "已取消",
            "failed": "失败"
          }
        },
        "text": {
          "cancel": "停止创作",
          "canceled": "已请求停止创作，草稿已保留。",
          "timeout": "文本生成超时，已请求停止。现有草稿已保留，可稍后重试。",
          "incomplete": "文字创作提前结束，没有返回完整内容。草稿已保留，请重试。"
        },
        "storage": {
          "nearCapacity": "当前探索已接近项目容量上限。请先导出需要保留的音频，再开始新的探索；清理存储不会缩减当前探索占用的空间。",
          "cleanup": "清理存储",
          "cleanupTitle": "删除已替换探索的数据？",
          "cleanupHint": "这将永久删除被替换的旧探索及其录音和乐谱。当前探索、待恢复记录、共享资产和已导出的音频均会保留；此操作不会停止 Runtime 任务。",
          "cleaned": "已清理 {{count}} 个未使用文件。",
          "cleanupFailed": "存储清理尚未完成",
          "cleanupFailedHint": "当前探索与待恢复数据均已保留。请等待当前音频操作完成后再试。",
          "retryCleanup": "重试清理",
          "loadFailedTitle": "项目暂时无法打开",
          "loadFailedHint": "已保存的项目仍被保留。请先重试打开，不会自动用空白项目覆盖。",
          "retryLoad": "重试打开",
          "failedTitle": "草稿暂时无法保存",
          "failedHint": "最新修改和录音引用只在当前窗口中。请重试保存后再关闭。",
          "retry": "重试保存"
        },
        "recovery": {
          "failedAfterGeneration": "音乐已生成，但暂时无法加载。可在版本列表中直接恢复试听，无需重新生成。",
          "title": "找回这次音乐任务",
          "forget": "移除恢复记录",
          "hint": "读取原任务并保存已有结果，不会再次提交生成。",
          "restore": "恢复试听",
          "loading": "正在加载音乐…",
          "failed": "暂时无法加载生成结果。恢复记录仍已保留，可稍后重试。"
        }
      }
    }
  }
} satisfies Resource;

export function normalizeOvertoneLocale(value: string | null | undefined): OvertoneLocale {
  const normalized = String(value || '').toLowerCase();
  return normalized.startsWith('zh') ? 'zh' : 'en';
}

export function resolveInitialOvertoneLocale(): OvertoneLocale {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(OVERTONE_LOCALE_STORAGE_KEY);
    if (stored === 'en' || stored === 'zh') return stored;
  } catch {
    // The locale is a renderer-local display preference; failure falls back to browser language.
  }
  const languages = window.navigator.languages?.length ? window.navigator.languages : [window.navigator.language];
  return normalizeOvertoneLocale(languages.find(Boolean));
}

export function persistOvertoneLocale(locale: OvertoneLocale): void {
  if (typeof window === 'undefined') return;
  try {
    // App-owned UI preference only: not Runtime/Realm truth and not shared business state.
    window.localStorage.setItem(OVERTONE_LOCALE_STORAGE_KEY, locale);
  } catch {
    // Display preference persistence is best-effort and must not block product usage.
  }
}

export function applyOvertoneDocumentLocale(locale: OvertoneLocale): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
}

export function registerOvertoneI18nResources(): void {
  if (!i18n.isInitialized) {
    void i18n.use(initReactI18next).init({
      lng: resolveInitialOvertoneLocale(),
      fallbackLng: 'en',
      resources: overtoneI18nResources,
      interpolation: { escapeValue: false },
    });
    return;
  }

  for (const locale of OVERTONE_LOCALES) {
    i18n.addResourceBundle(
      locale,
      'translation',
      overtoneI18nResources[locale].translation,
      true,
      true,
    );
  }
}

registerOvertoneI18nResources();
