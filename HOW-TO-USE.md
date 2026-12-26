# Usage guide

## 1. Work with safe fixtures

Open `index.html` locally. Use the example button first. Copy the **JSON structure reaching the guard** from your workflow, with fictional or redacted values. For example, HTTP response options may wrap a payload in `body`, or the workflow may split a top-level array into individual items. Model the actual per-item `json` shape, not necessarily the raw HTTP response. Never paste secrets, live contact data, credentials, headers containing tokens or real personal information.

The baseline should represent an intentionally known-good shape. The second fixture may represent an unsafe response (default: block) or a compatible response (choose pass). Pick the desired outcome based on business intent, not the generator result.

## 2. Select meaningful rules

Discover paths from the baseline; no rules are automatically created. Click a suggested path to explicitly add it, or manually add a path. Change presence and types by editing the row. Only include fields downstream logic actually needs.

| Path | Type | Presence | Meaning |
|---|---|---|---|
| /records | array | Required | Response must have records array |
| /records/*/id | string | Required | Every record has a string id |
| /records/*/amount | number | Required | Every amount is finite number; zero is fine |
| /records/*/active | boolean | Required | False is valid |
| /records/*/email | string | Optional | Missing allowed; null not allowed |
| /pagination/next | string, null | Required | Explicitly allows end-of-page null |

The path notation is JSON Pointer-inspired, with additional wildcard and escaping rules: empty path means root; slash is a delimiter, `~0` encodes tilde, `~1` encodes slash, `~2` encodes a literal asterisk. A whole segment `*` addresses every element of an array only. Specific non-negative integer indices also work. Other array attributes are rejected. For optional rules, a missing ancestor is allowed; a present malformed ancestor is blocked. A wildcard over an empty array passes the element checks; select a required nonempty-array rule for the collection if an empty response is unacceptable.

Types: string, number (finite), integer (safe), boolean, object (non-null, non-array JSON object), array, nonempty-array, null. Multiple accepted types can be comma-separated. This checks shape only: empty strings, numerical ranges, date validity, identifier uniqueness and pagination completeness are not checked. Optional does not mean nullable. Avoid selecting dynamic object keys carrying IDs, names or secrets.

Path discovery is capped (200 paths); enter missing paths manually. Inputs max 500,000 characters each, 64 rules, 32 path levels, 50,000 validation visits per item, 100 reported findings before a limit flag. Generated code rejects empty or >10,000 item batches and validates per item. JavaScript JSON.parse has normal number precision and duplicate-property behavior (last value wins); do not rely on this tool to detect duplicate JSON keys or preserve arbitrary precision integers.

## 3. Review results

Run contract check. Baseline must pass; changed fixture must produce the specified outcome. The UI blocks code export otherwise. Read every finding and fix actual contract mistakes before deploying. No values are copied into reported type findings. Redacted path names and metadata may still be shown.

Download the JS or copy it. Clipboard permission may be denied; the textarea or download is an alternative. Download a fixture bundle separately after confirming it is redacted; the bundle contains the actual sample values, while the generated JavaScript includes only rules.

## 4. Stage in n8n, never start with production writes

1. Duplicate a workflow for testing with fictional data. Disable or remove all actual downstream CRM writes.
2. Insert a JavaScript **Code** node immediately before the intended CRM-write step, after the HTTP Request response is shaped as required. Choose **Run Once for All Items**.
3. Paste and review the generated JavaScript. Under Settings choose **On Error: Stop Workflow**. Never use Continue on error or route an error output to a write. Avoid a bypass branch that writes unvalidated data.
4. Pin/mock the known-good fixture and execute the Code node. It should return unchanged item objects (including existing metadata). Pin a negative fixture and test again; it should stop with a contract guard error. Check every negative fixture, including mixed batches, missing data, type drift and any required pagination fields.
5. Review actual item structure and runtime compatibility on your installed n8n version. A valid contract is not proof of business correctness. Verify idempotency, rate limits, authentication, pagination completion, and mapping separately. Do not assume automatic retry or rollback.
6. Only after controlled testing, and with your own authorization, integrate into an actual workflow. The guard does not send HTTP requests, monitor APIs, or write any CRM data. If the guard fails, inspect a redacted response and investigate the upstream change. Do not blindly loosen the contract.

Official n8n documents: [Code node](https://docs.n8n.io/code/code-node/), [current node input](https://docs.n8n.io/code/builtin/current-node-input/), [data pinning and mocking](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/pin-and-mock-data.md).

## 5. Run local fixture tests and rebuild (optional)

Node.js is needed for commands below, not for opening the page. No package installation required for the default tests.

```sh
node --test test.cjs ui.test.cjs
node run-fixtures.cjs
node run-fixtures.cjs /path/to/contract-fixtures.json
node build.cjs
```

A downloaded bundle contains two fixtures with expectations. Add more fictional cases manually to the bundle when useful. The runner tests the same guard library, while the repository's unit suite tests generated n8n code in a synthetic Node environment. Full real-browser tests require existing Playwright and a Chromium binary that supports its sandbox; set CHROMIUM_PATH if not the default. They are optional, not included in the passing count.

## 6. Data handling and limits

The utility has no persistence feature and no network access code. It is not a sandbox for malicious JavaScript pasted into workflow code. It treats pasted JSON as data. Verify downloaded code prior to use. Clear inputs after each use; closing the page removes the page state, but device downloads, clipboard, form/browser recovery, and history may remain outside the page's control. Protect and delete exported fixtures according to your policy. A separate CRM or n8n runtime may store its own execution input records.

Do not publish live fixture data in issues. Use minimal synthetic examples when reporting defects.
