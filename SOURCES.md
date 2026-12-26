# Motivation and references

## Problem evidence

- n8n Community, [An API can break your n8n workflow without returning a single error](https://community.n8n.io/t/an-api-can-break-your-n8n-workflow-without-returning-a-single-error/340472), posted Dec 26, 2026 (forum indicated 7:53 a.m.; timezone not stated). It described response shape changes despite HTTP success in an Activepieces integration, and the use of contract fixtures. The author had already implemented their own defensive approach; this is inspiration, not an unresolved bug or a claim we authored the original solution. No reproduction of the original author's code or fixtures. Indexed search excerpt was checked; the direct tool open later failed, so do not treat this as a verified present-day live reproduction.
- [n8n Code node](https://docs.n8n.io/code/code-node/) explains JavaScript and the two execution modes.
- [n8n current node input](https://docs.n8n.io/code/builtin/current-node-input/) documents `$input.all()`.
- [n8n data pinning and mocking](https://github.com/n8n-io/n8n-docs/blob/main/docs/build/work-with-data/pin-and-mock-data.md).
- [RFC 6901 JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901) for inspiration on slash paths and escapes. The tool adds `*` and `~2` and is **not** a fully RFC-compatible pointer implementation.

## Related software and boundaries

General-purpose JSON Schema validators such as [Ajv](https://github.com/ajv-validator/ajv) already support richer constraints. Response/schema drift tools such as [SchemaGlow](https://github.com/goutamadwant/schemaglow), [Schema Drift Detector CLI](https://github.com/MrFrayman/Schema-Drift-Detector-CLI), and [API Diff Inspector](https://github.com/rishapgandhi/api-diff-inspector) are related alternatives. This repository provides a deliberately small, offline, user-selected path contract and ready-to-review n8n Code-node generator, rather than attempting full schema validation or live replay. No claim that the concept is unprecedented; implementations and tests here are original and do not include third-party source code.
