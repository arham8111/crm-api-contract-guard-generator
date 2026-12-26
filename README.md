# CRM API Contract Guard Generator

**Catch response-shape drift before your automation writes the wrong data to a CRM.**

A successful HTTP response can still carry an incompatible payload. This independent, free, offline utility lets you compare two redacted JSON fixtures, choose the small set of fields your workflow actually depends on, and generate a fail-closed JavaScript guard for an n8n Code node. No API keys, accounts, packages or server needed to use the page.

> v0.1.0 preview — development/testing utility, not a production-certified integration or a full JSON Schema validator.

## Quick start

1. Download the repository ZIP, extract it, and open **index.html** in a modern browser.
2. Load the synthetic example or paste two **redacted** JSON responses.
3. Discover observed paths and select only meaningful fields, or add rules manually.
4. Explicitly choose presence and accepted types, then run the check.
5. If the known-good fixture passes and the changed fixture matches your expected result, copy or download the generated JavaScript. Review it before use. The separate fixture JSON includes actual fixture content only on explicit confirmation.

See [HOW-TO-USE.md](HOW-TO-USE.md) for path syntax, n8n setup, staged validation and fixture testing.

## What it catches

- Missing required fields, renamed fields, unexpected nulls, incompatible JSON types.
- Numeric zero and boolean false are valid values, not missing.
- Nested objects and every item of selected arrays, including nested arrays.
- Optional fields can be absent; present values must match the selected type.
- One or more accepted types; optional explicit non-empty array and safe-integer checks.
- Pagination only when you explicitly contract the relevant fields.

Extra fields are allowed. No business-semantic assertions, automatic mapping, automatic retries, API calls, response completeness checks, or write operations. This is not a replacement for vendor documentation, full JSON Schema, or end-to-end tests. Empty arrays pass element rules; explicitly select nonempty-array if required.

## Privacy and integration

No remote assets, network calls, local/session storage, credential collection or execution of pasted JSON. JSON is parsed as data only; the UI inserts text safely. The standalone page uses a restrictive CSP. Generated code contains the chosen **paths and types** but not fixture values; avoid customer identifiers even in field names. Fixture files contain pasted data, so redact or use fictional records. Clipboard, browser session restoration and downloads are controlled by your device; clear the page and close it afterwards.

The generated n8n node reads the current items, validates each item's JSON and returns original items unchanged if all pass. On the first invalid item it throws a non-value error. Use JavaScript **Run Once for All Items** mode and set On Error to **Stop Workflow**, before the write node. Do not wire an error or fallback branch into a CRM write. No error event values are deliberately included, but n8n execution history may retain inputs, so configure retention/access appropriately. The validator cannot stop writes executed earlier in a workflow or across another batch.

## Tested behavior

- `node --test test.cjs ui.test.cjs` — 30 tests (25 core and generated code, 5 simulated DOM using actual embedded scripts).
- `node run-fixtures.cjs` — six example expectations, all matched.
- `node run-fixtures.cjs /path/to/contract-fixtures.json` — run downloaded fixture bundle with Node.js.
- The actual Chromium smoke script is supplied separately (`browser-smoke.cjs`); requires an already installed Playwright and sandbox-capable Chromium. In the development environment the Chromium executable was missing, so full real-browser interaction/layout and actual downloads are **not verified**. No n8n runtime, live API or production CRM connection was tested. Generated n8n code was exercised with synthetic `$input.all()` in Node.js.

## Files

| File | Purpose |
|---|---|
| index.html | Self-contained offline page, no installation |
| guard.js / ui.js / shell.html | Original source files |
| build.cjs | Rebuild standalone HTML using Node.js |
| test.cjs / ui.test.cjs | Core, generated-code and simulated UI regression tests |
| browser-smoke.cjs | Optional true browser smoke test |
| run-fixtures.cjs | Local test runner for exported fixture bundles |
| examples/contract-fixtures.json | Synthetic positive and negative cases |
| HOW-TO-USE.md | Setup and safety instructions |
| SOURCES.md | Motivation and reference links |
| LICENSE | MIT license |

## Why this exists

A Dec 26, 2026 n8n community report described a successful response with incompatible fields or pagination in an integration. The author already used contract fixtures; our tool adapts that general defensive technique into an explicit local workflow guard generator. Existing JSON Schema validators and response-diff tools serve overlapping needs. This is a focused convenience tool, not a claim of novelty or authorship of the reported experience. See [sources](SOURCES.md).

Independent project by Muhammad Arham Tahir, with AI-assisted implementation. No affiliation with n8n, Activepieces, GoHighLevel or another CRM vendor.
