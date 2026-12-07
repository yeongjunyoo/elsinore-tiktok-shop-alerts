# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.1] - 2026-12-07

### Added
- `SECURITY.md`, this changelog, and a GitHub Actions CI workflow (`node --check`, JSON validation, offline MCP stdio smoke test).
- `server.json` `icons` (stable unhashed `https://elsinore.app/icon-512.png` and `https://elsinore.app/icon.svg`), validated against the 2025-12-11 MCP server schema and published to the Official MCP Registry.

### Changed
- README updated with hosted Streamable HTTP playground link, starter prompts, read-only resources, and `get_store_events` optional `kind` filter.

## [1.0.0] - 2026-12-06

### Added
- Zero-dependency stdio MCP server (`mcp/server.mjs`, Node 20+) with read-only tools: `list_tracked_stores`, `resolve_tiktok_shop_url`, `get_store_events`, `get_store_products`, `get_recent_events`.
- MCP tool annotations (`readOnlyHint`, titles) and argument descriptions.
- Hosted Streamable HTTP endpoint `https://api.elsinore.app/mcp` and Official MCP Registry `server.json` (`app.elsinore/tiktok-shop-alerts`).
- Google Sheets tracker (`google-sheets/Code.gs`), n8n workflow template (`n8n/`), and signed webhook receiver (`webhook-receiver/server.mjs`, HMAC-SHA256).
- `Dockerfile` and `glama.json` for Glama server inspection.

[Unreleased]: https://github.com/yeongjunyoo/elsinore-tiktok-shop-alerts/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/yeongjunyoo/elsinore-tiktok-shop-alerts/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/yeongjunyoo/elsinore-tiktok-shop-alerts/releases/tag/v1.0.0
