# Security Policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 1.0.x   | Yes       |

## Scope

This repository contains client-side tooling for the public Elsinore API:

- `mcp/server.mjs` — stdio MCP server (read-only, calls `https://api.elsinore.app/v1/*`, no credentials)
- `webhook-receiver/server.mjs` — reference receiver that verifies `X-Elsinore-Signature` (HMAC-SHA256)
- `google-sheets/Code.gs`, `n8n/` — templates

The hosted endpoint `https://api.elsinore.app/mcp` is read-only and unauthenticated by design; it exposes only public storefront data.

## Reporting a vulnerability

Please report security issues privately via GitHub's
[private vulnerability reporting](https://github.com/yeongjunyoo/elsinore-tiktok-shop-alerts/security/advisories/new)
rather than a public issue. Include steps to reproduce and the affected file or endpoint.

We aim to acknowledge reports within 3 business days and to ship a fix or mitigation for confirmed issues as quickly as possible. Never include real webhook secrets in a report.
