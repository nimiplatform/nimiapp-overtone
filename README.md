# Overtone · 泛音

Overtone keeps a lyric notebook, arrangement, score and multiple takes in the same project. Use the [studio guide](NIMI_APP.md) or [中文使用指南](NIMI_APP.zh-CN.md) to start writing or import a recording.

## Working with a take

- Move **Energy** and **Surprise** to guide a proposal. Keep a promising direction, then edit the sections and lyrics before rendering.
- Switch between takes at the current playback position. Loop a passage or export a trim as a separate WAV, keeping the original recording.
- Edit ABC or MIDI notation directly. Transcribe a recording to an editable score, separate stems or use a reference recording for voice conversion.

## Model choices and recovery

Writing by hand needs no model. Open Nimi Center with the Nimi button on the side to select models for writing, music generation, transcription, voice conversion and separation independently. When a tool needs a model, its button opens the corresponding choice in Nimi Center. Changing models keeps the current draft open. An unavailable audio tool leaves other tasks accessible.

The project retains job references for recovery. Check the existing task before submitting another generation. Audio uploads use the streaming API. Notation in `text/vnd.abc` and references to stored assets use the typed artifact API. Cloud services receive the inputs for the operation you select.

## Development

Install the Node and pnpm versions in `package.json` and run `pnpm install --frozen-lockfile`. Use a signed-in Nimi Home with Developer Mode enabled. Start the desktop workspace with `pnpm dev` or use `pnpm run dev:web` for the browser. Use the same development registration when testing project recovery.

Run `pnpm run typecheck`, `pnpm test` and `pnpm exec nimi-app check --production`. Use `pnpm run build`, `pnpm run build:web:release` and `pnpm run build:mobile` for the corresponding assets. Check playback, microphone access and file export on the target device.

Earlier release links  [v0.1.8](https://github.com/nimiplatform/nimiapp-overtone/releases/tag/v0.1.8) · [#81](https://github.com/nimiplatform/nimi-app-registry/pull/81)
