# AGENTS.md
- Treat `.nimi/methodology/authority-authoring.yaml` as the `@nimiplatform/nimi-coding` managed authoring guide.
- Keep auth, App Access declarations, manifest, and Electron shell glue aligned with the current `@nimiplatform/app-tools` Local App contract.
- Product code lives under `src/overtone/**` and `src/shell/routes/product-area.tsx`; it consumes the common `NimiAppRuntimeClient` from the shared Kit Desktop/Web/Android session. Desktop file mechanics stay in the Desktop entry; Web downloads owned media through the shared asset reader; Android uses that reader and an App-private cache file for the system share sheet.
- `.nimi/admission/**` and `ADMISSION.md` are developer-submitted review inputs, not platform admission truth.
- Local checks are pre-submission self-checks only.

## Core Boundary Model

New app code must follow the platform ownership chain:

`Runtime / Realm truth -> @nimiplatform/sdk interface -> app consumer`

The app may compose product UI and app-specific workflows, but it must not create
a second source of truth for platform-owned data, execution state, permissions,
identity, model routing, memory, or admission.

## What Goes Where

### Runtime

Use Runtime for local execution and runtime-owned capability truth:

- AI/model execution, local model catalog, readiness, route selection, warm state, and runtime config.
- Runtime Agent execution, agent turn/session projection, runtime cognition/memory, and future Runtime-owned External Agent action plane.
- Local capability facts that require Runtime authority, validation, audit, or fail-closed semantics.

Do not reimplement Runtime facts in the app with local stores, ad hoc provider/model constants, local HTTP bypasses, or direct private endpoints.

### Realm

Use Realm for cloud canonical business truth:

- Account/profile identity, relationship/social truth, backend-owned entities, cloud persistence, entitlement-like product data, and server-audited state.
- Any data that must be shared across devices, users, or backend workflows.

Do not keep a parallel app-local database that claims to be the canonical copy of Realm-owned data.

### `@nimiplatform/sdk`

Use SDK as the only app-facing interface layer for Runtime and Realm:

- Typed clients, method IDs, request/response schemas, projections, pagination, and platform error/reason-code handling.
- SDK may aggregate typed projections, but it must not become a hidden truth owner.

Do not call Runtime/Realm private REST endpoints directly from app code when a SDK projection exists or should exist.

### `@nimiplatform/kit`

Use Kit for reusable UI and headless product primitives:

- Shared controls, layout primitives, chat/panel/headless composition helpers, accessibility behavior, tokens, and platform-aligned interaction patterns.
- Prefer Kit primitives before creating local components for common platform UI.

Do not fork Kit behavior into app-local copies unless the app has a genuinely product-specific interaction that Kit does not cover.

### Electron Local App shell

Use the Desktop-supervised Electron carrier for local development:

- `pnpm dev` must enter through `nimi-app dev --shell electron`.
- CDP is requested through the official launcher and remains loopback-only.
- The preload exposes only the Kit standard bridge; the main process registers the protected Local App bridge and asset media platform.

Do not launch Electron directly or implement Runtime/Realm authority, grants, admission, model routing, token custody, or generic Runtime transport in the app shell.

### Kit UI Glass Style

Use Nimi Kit UI tokens and glass style for product surfaces unless the app has an admitted product-specific visual system:

- Prefer Kit surfaces, buttons, inputs, overlays, navigation, focus rings, spacing, typography, and glass tokens.
- Keep local CSS limited to app-specific layout and content treatment.

Do not recreate one-off glass cards, shadows, gradients, or control styling when Kit already provides the pattern.

## App-Owned Scope

The app owns product-specific screens, user intent wiring, view-model projection, ephemeral UI state, and product-specific data that is not Runtime-owned or Realm-owned.

Before adding durable local storage, an app-owned Electron command, a private endpoint call, or a platform-like registry, decide and document why the data is app-owned rather than Runtime/Realm-owned.

## Boundary Checklist

- Durable canonical data? Use Realm or Runtime, then consume through SDK.
- Execution/capability/readiness/model/memory truth? Use Runtime through SDK.
- Backend business object or relationship/account truth? Use Realm through SDK.
- Shared UI, layout, chat shell, controls, or glass styling? Use Kit.
- OS helper or native shell action? Use an admitted standard Local App operation or a bounded app-owned Electron command.
- Unsure who owns it? Stop and write an authority note before implementing.

## Forbidden Shortcuts

- No app-level REST bypass around SDK.
- No duplicate auth/session/permission/admission truth.
- No local canonical mirror of Runtime/Realm data.
- No provider/model hardcoding as product truth.
- No compatibility dual-write or pseudo-success state.
- No importing Runtime internals, generated private clients, or Desktop product source.

<!-- nimicoding:managed:agents:start -->
# Nimi Coding Managed Block

- Canonical product authority lives under `.nimi/spec/**` (`*.authority.yaml` or `*.authority.md` only). Keep derived and local verification output under `.nimi/local/**`; it is never product authority.
- Invoke the pinned project-local CLI as `pnpm exec nimicoding` from the repository root (never a global `nimicoding` binary in `PATH`). Routine implementation against settled contracts needs no authority call; query on demand when editing `.nimi/spec/**` or resolving an authority, ownership, static-dependency, or explicit-link question.
- Before editing authority, running authority or code queries, or adding `@nimi-authority` markers, read `.nimi/methodology/authority-authoring.yaml` on demand for full commands, budgets, boundaries, and examples.
- After editing `.nimi/spec/**`, run `pnpm exec nimicoding authority fmt` on each changed file, then `pnpm exec nimicoding authority check .nimi/spec` on the complete canonical root. Refused, missing, or incomplete results supply no usable context; pause only decisions that depend on them.
<!-- nimicoding:managed:agents:end -->

<!-- nimi-app:managed:start -->
## Nimi App development

- For Nimi feasibility, integration, upgrades, Home introductions, verification or release, use the [App lifecycle guide](.agents/skills/nimi-app-lifecycle/SKILL.md) and the relevant scenario. Follow this App's own guides for business tasks.
- Keep the user's scope and decisions. Audits and plans deliver evidence and recommendations. Implement only when authorized. Recheck earlier assumptions if inputs change.
- `nimi.app.yaml` v2 declares intent. `package.json` supplies the version. Preserve the App's Host, product logic, accounts, registry ranges and licenses. Use the public SDK and App Shell for Nimi access.
- **Keep integration non-intrusive and ownership clear**: Nimi Center (`<nimi-shell>`) owns sign-in, PC connection status, transient reconnect notices and model selection. Mount `<nimi-shell>` as an empty sibling (never wrap the App root) and gate Nimi actions on demand with `requireNimiRuntime()`. Do not add persistent Nimi status bars, connection badges or optional-slot nags to App headers, sidebars or onboarding. Unauthenticated usage, draft lifecycle and local/managed storage strategy belong strictly to the App, not Nimi.
- Keep the English Home introduction in `NIMI_APP.md` and translations in `NIMI_APP.<lang>.md` for other languages. Keep App-specific instructions outside this managed block and the lifecycle skill directory.
- Verify the actual user outcome. Report command checks separately and mark relevant unrun paths `NOT-VERIFIED` with their impact.
<!-- nimi-app:managed:end -->
