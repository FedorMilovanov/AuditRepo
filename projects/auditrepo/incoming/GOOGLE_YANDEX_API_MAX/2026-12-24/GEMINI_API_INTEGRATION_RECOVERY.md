# Gemini API integration recovery — MP3Bot and Baptist

**Date:** 2026-12-24  
**Method:** cloud-only GitHub source inspection; no local machine, token or live API request used.

## 1. MP3Bot — substantial official Gemini API integration confirmed

Repository: FedorMilovanov/mp3telegrambot

The integration is not a thin one-off client. It has a dedicated operating contract and shared runtime infrastructure:
- requirements.txt pins the official Python SDK google-genai >=2.34.0,<3.0.0.
- core/globals.py imports google.genai and google.genai.types, reads GEMINI_API_KEY and GEMINI_API_KEY_2..4 from environment and initializes shared clients.
- services/gemini_analyze.py performs audio analysis using client.aio.models.generate_content and reuses uploaded audio parts.
- services/gemini_router.py provides a shared transport/router, bounded global transient retry budget, client rotation and same-project suppression after explicitly project-scoped quota errors.
- core/gemini_quota_domains.py treats quota-domain labels as opaque local metadata and does not infer project identity from the key value.
- services/gemini_capacity_control.py separates backend overload (503), quota/rate limiting (429), and timeout domains; it has bounded concurrency, retry and circuit controls.
- tests/test_gemini_global_quota_domains.py covers shared project quota behavior.
- docs/gemini-operations.md defines model roles, free-tier constraints, key/project quota domains and no semantic downgrade policy.

**Assessment:** MP3Bot is the strongest Gemini API integration discovered so far. It uses the current official Python SDK and has unusually mature quota/retry safeguards. No second Gemini client should be built for this workload.

**Open verification:** source shows key slots and local opaque quota-domain labels, but the actual key-to-project mapping, current model availability for each project, effective free/paid tier, and live API success cannot be established from GitHub source. Do not print or copy local key values. When the workstation is idle, verify project mapping through safe metadata or a bounded approved API read; never infer that four keys represent four projects without verified metadata.

## 2. Baptist — confirmed legacy browser-side Gemini integration and urgent key-exposure risk

Repository: FedorMilovanov/baptist

Exact source evidence:
- package.json declares @google/generative-ai ^0.24.1.
- src/services/gemini.ts imports GoogleGenerativeAI from that package.
- The function reads import.meta.env.VITE_GEMINI_API_KEY.
- It initializes the Gemini client directly in frontend code and calls getGenerativeModel({ model: 'gemini-1.5-flash' }) followed by generateContent().
- vite.config.ts builds a single-file browser bundle with viteSingleFile().

Two independent problems are present in source:

### 2.1 API key is configured as a Vite VITE_ variable in browser code

Vite exposes VITE_-prefixed variables to client-side code and embeds their values in the production bundle. The code initializes the SDK inside a frontend service, so if VITE_GEMINI_API_KEY is configured for a production build, the API key is recoverable from the published bundle/network requests.

This is a credential-exposure design, not proof that a non-empty key is currently configured or that a key has already been abused. The risk is nevertheless high and should be treated as urgent if production uses this feature.

Required owner handoff:
- Do not put a Gemini API key in VITE_* or any browser bundle.
- Move the call behind a server-side endpoint / controlled backend function.
- Keep the key in server-side secret storage only.
- Add request validation, per-user/IP abuse limits, budget limits, and safe error handling.
- Rotate/restrict any key previously used in a public Vite build after inspecting provider usage; do not publish the replacement.
- If no backend is available, disable the Gemini feature rather than shipping a client-side secret.

### 2.2 Model and SDK are legacy

- The source selects gemini-1.5-flash, which is not a current supported model; official Gemini guidance now points to current model identifiers.
- The project uses the legacy @google/generative-ai JavaScript package. Google's current JavaScript SDK quickstart uses @google/genai and GoogleGenAI.

This should be treated as a maintenance and availability defect. Do not blindly upgrade dependencies or switch models without checking the current supported model list and validating response behavior against the app's prompt and UI contract.

Official sources:
- Vite env variables: https://vite.dev/guide/env-and-mode
- Gemini API current JS SDK: https://ai.google.dev/gemini-api/docs/get-started
- Gemini model list: https://ai.google.dev/gemini-api/docs/models
- Gemini deprecations: https://ai.google.dev/gemini-api/docs/deprecations

## 3. Ownership and safe action

No Baptist Product file was changed. The finding has been handed off as [Baptist issue #14](https://github.com/FedorMilovanov/baptist/issues/14). The issue is unassigned; the repository currently has several open Dependabot PRs, but none changes the Gemini SDK or client secret boundary. Do not create a competing implementation branch if a project owner/agent takes the issue.

The exact next steps are:
1. Check Baptist repository current open PRs/issues and assigned owner.
2. Confirm whether production build actually receives VITE_GEMINI_API_KEY without reading or printing the value.
3. If a key has ever been included in a deployed bundle, treat it as public and arrange rotation/restriction through the owner.
4. Implement a server-side proxy only if the product has an available, secure backend; otherwise disable the exposed client call.
5. Migrate to @google/genai and a currently supported model in a separate reviewed change.
6. Add a regression test that fails if VITE_GEMINI_API_KEY or any Gemini secret is referenced from client source or emitted into the build.

## 4. Integration register update

| Repository | Provider surface | Classification | Priority | Owner action |
|---|---|---|---|---|
| mp3telegrambot | Gemini Developer API (GenerateContent / audio) | Direct official SDK client confirmed; live auth unverified | High value / preserve | Verify quota-domain mapping and model availability when workstation idle |
| baptist | Gemini Developer API (GenerateContent) | Direct client confirmed; browser-exposed key pattern; obsolete model + legacy JS SDK | Urgent security/availability handoff | Server-side secret boundary, key rotation/restriction, SDK/model migration |

## 5. Evidence boundaries

The VITE_ key exposure follows from Vite's documented build-time client exposure and the inspected frontend call path. The report does not claim that a real key value exists, that a production build currently contains a key, or that abuse has occurred. Those facts require safe production artifact/secret metadata checks and owner authorization.

No credentials, token values, private environment files or API responses were accessed or stored.
