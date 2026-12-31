# Gemini API security finding — Baptist

**Date:** 2026-12-24  
**Method:** cloud-only GitHub source inspection; no local machine, token or live API request used.

## Scope

Gemini integration work in MP3Bot is explicitly outside this department's scope and is not being developed, migrated, or duplicated. This document records only an independently discovered Baptist frontend security/maintenance finding.

## Baptist — browser-side Gemini integration and key-exposure risk

Repository: FedorMilovanov/baptist

Exact source evidence:
- package.json declares @google/generative-ai ^0.24.1.
- src/services/gemini.ts imports GoogleGenerativeAI from that package.
- The function reads import.meta.env.VITE_GEMINI_API_KEY.
- It initializes the Gemini client directly in frontend code and calls getGenerativeModel({ model: 'gemini-1.5-flash' }) followed by generateContent().
- vite.config.ts builds a single-file browser bundle with viteSingleFile().

### 1. API key boundary

Vite exposes VITE_-prefixed variables to client code and embeds their values in the production bundle. The inspected call path initializes the SDK inside a frontend service, so if VITE_GEMINI_API_KEY is populated for a production build, the key is recoverable from the published client artifact.

This is a credential-exposure design, not proof that a non-empty key is currently configured, that a production bundle has contained one, or that abuse has occurred.

Required owner action:
- Confirm whether production builds ever receive VITE_GEMINI_API_KEY, without printing or committing the value.
- If any key was included in a public bundle, treat it as exposed; inspect usage, restrict/rotate it through the owner and never publish the replacement.
- Move the call behind an authorized server-side endpoint with validation, abuse/rate limits and spend controls. If no backend is available, disable the client-side Gemini call.
- Add a regression check preventing Gemini secrets or VITE_GEMINI_API_KEY from entering client source/build artifacts.

### 2. Legacy SDK and model

The source uses @google/generative-ai and gemini-1.5-flash. These need a separately reviewed migration to the current supported @google/genai SDK and a currently supported model, after validating response behavior against the app's prompt and UI contract. Do not upgrade blindly.

Official sources:
- Vite env variables: https://vite.dev/guide/env-and-mode
- Gemini API current JS SDK: https://ai.google.dev/gemini-api/docs/get-started
- Gemini model list: https://ai.google.dev/gemini-api/docs/models
- Gemini deprecations: https://ai.google.dev/gemini-api/docs/deprecations

## Ownership and handoff

The finding has been handed off as [Baptist issue #14](https://github.com/FedorMilovanov/baptist/issues/14). The issue is currently unassigned. No Baptist Product files or credentials were modified by this audit.

## Evidence boundaries

The VITE_ exposure follows from Vite's documented client exposure and the inspected frontend call path. This report does not claim that a real key value exists, that a production build currently contains a key, or that abuse has occurred. Those facts require safe production artifact/secret metadata checks and owner authorization.
