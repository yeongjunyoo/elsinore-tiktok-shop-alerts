# Elsinore — US TikTok Shop Competitor Price & New-Product Alert Toolkit

[![Official MCP Registry](https://img.shields.io/badge/Official_MCP_Registry-app.elsinore%2Ftiktok--shop--alerts-blue)](https://registry.modelcontextprotocol.io/v0/servers?search=elsinore)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Glama MCP connector](https://glama.ai/mcp/connectors/app.elsinore/tiktok-shop-alerts/badges/score.svg)](https://glama.ai/mcp/connectors/app.elsinore/tiktok-shop-alerts)
[![Glama MCP server](https://glama.ai/mcp/servers/yeongjunyoo/elsinore-tiktok-shop-alerts/badges/score.svg)](https://glama.ai/mcp/servers/yeongjunyoo/elsinore-tiktok-shop-alerts)
[![mcpservers.org](https://img.shields.io/badge/mcpservers.org-listed-blue)](https://mcpservers.org/servers/elsinore-app-tiktok-shop-mcp)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-yeongjunyoo-elsinore-tiktok-shop-alerts-77b052a7/badge.svg)](https://www.tensorblock.co/mcp/servers/github-yeongjunyoo-elsinore-tiktok-shop-alerts-77b052a7)

Open-source MCP server, Google Sheets tracker, n8n workflow template, and signed webhook receiver for **[Elsinore](https://elsinore.app/?ref=gh_readme)** — the US TikTok Shop competitor price, promotion, and new-product tracker.

Every change includes an **exact check timestamp** and a **direct TikTok Shop source link**. Zero estimated GMV or guessed revenue.

## Use it in 60 seconds

Hosted remote MCP server (Streamable HTTP) at `https://api.elsinore.app/mcp` — no API key, no sign-up, no TikTok Seller OAuth.

**Try it in your browser first (1 click, no install):** [elsinore.app/tiktok-shop-mcp#playground](https://elsinore.app/tiktok-shop-mcp?ref=gh_oss#playground) — the playground runs all 5 read-only tools, the 3 starter prompts, and the 2 read-only resources against live data, with no client, sign-up, or API key, before you add the server anywhere.

**Claude Code:**
```bash
claude mcp add --transport http elsinore https://api.elsinore.app/mcp
```

**Claude Desktop / claude.ai:** Settings → Connectors → *Add custom connector* → paste `https://api.elsinore.app/mcp`.

**Cursor** (`.cursor/mcp.json`):
```json
{"mcpServers":{"elsinore":{"url":"https://api.elsinore.app/mcp"}}}
```

**Codex CLI:**
```bash
codex mcp add elsinore --url https://api.elsinore.app/mcp
```
or in `~/.codex/config.toml`:
```toml
[mcp_servers.elsinore]
url = "https://api.elsinore.app/mcp"
```

Then ask your agent, e.g. *"What price changes and new products did tracked US TikTok Shop stores post recently?"* — it will call `get_recent_events`. Tools: `list_tracked_stores`, `resolve_tiktok_shop_url`, `get_store_events`, `get_store_products`, `get_recent_events`.

**Filter one store's changes by type:** `get_store_events` takes an optional `kind` argument: `all` (default), `price_change`, `promo_change`, `new_listing`, or `delisted`. Any other value is rejected with JSON-RPC `-32602`. Use it on stores that launch a lot of products, so price moves aren't buried under new listings:
```bash
curl -s -X POST https://api.elsinore.app/mcp   -H "content-type: application/json" -H "accept: application/json, text/event-stream"   -d '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"get_store_events","arguments":{"store":"dream-pairs","kind":"price_change","limit":5}}}'
```

Stores can be passed as a slug (`cosrx-us`), a store name (`COSRX US`), a TikTok `@handle` (`@cosrxus`), or a numeric `seller_id`. Name and `@handle` matching is local to the tracked-store list (call `list_tracked_stores` if unsure).

**Quick test (no client needed)** — lists the 5 tools:
```bash
curl -s -X POST https://api.elsinore.app/mcp \
  -H "content-type: application/json" -H "accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

**See live data in one command** — the 2 latest verified changes across tracked US TikTok Shop stores:
```bash
curl -s -X POST https://api.elsinore.app/mcp \
  -H "content-type: application/json" -H "accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_recent_events","arguments":{"limit":2}}}'
```

**Built-in starter prompts** (hosted server, `prompts/list` / `prompts/get`) — pick one from your client's prompt menu:
- `competitor-daily-brief` (optional `store`) — the last day of price changes, promo-badge swaps, and new launches, with an `elsinore_url` link per item.
- `audit-store-pricing` (required `store`) — a store's recent price changes and promo swaps read against list price.
- `spot-new-launches` (optional `store`) — newly listed products for one store or across all tracked stores.

All three only read public data; they ask the model to cite the returned rows and not to estimate GMV, revenue, or discount percentages.

**MCP resources (read-only, hosted):**

The hosted server also exposes 2 resources (`resources/list` / `resources/read`) that clients can attach as context:
- `elsinore://stores` — the tracked US TikTok Shop stores.
- `elsinore://events/recent` — the latest detected changes across tracked stores.

```bash
curl -s -X POST https://api.elsinore.app/mcp \
  -H "content-type: application/json" -H "accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":3,"method":"resources/list"}'
```

Listed on the [Official MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=elsinore) (`app.elsinore/tiktok-shop-alerts`), [Glama](https://glama.ai/mcp/servers/yeongjunyoo/elsinore-tiktok-shop-alerts), and [mcpservers.org](https://mcpservers.org/servers/elsinore-app-tiktok-shop-mcp).

You can also browse the tools and test them online before installing: the hosted endpoint on the [Glama connector listing](https://glama.ai/mcp/connectors/app.elsinore/tiktok-shop-alerts), and this repo's stdio server (quality score, tool schemas, MCP Inspector) on the [Glama server listing](https://glama.ai/mcp/servers/yeongjunyoo/elsinore-tiktok-shop-alerts).

**Human-readable setup page:** [elsinore.app/tiktok-shop-mcp](https://elsinore.app/tiktok-shop-mcp?ref=gh_readme)

**For sellers (no code):** get free email alerts when competitors change prices or launch products at [elsinore.app](https://elsinore.app/?ref=gh_readme) (free for up to 3 shops, no card).

---

- **Web app (Free for up to 3 shops, no card):** [elsinore.app](https://elsinore.app/?ref=gh_readme)
- **Live public indexes:** [Price drops & promo swaps](https://elsinore.app/price-drops?ref=gh_readme) · [New product launches](https://elsinore.app/new-products?ref=gh_readme) · [Atom feed](https://elsinore.app/feed.xml)
- **Live public store pages:** [elsinore.app/stores](https://elsinore.app/stores?ref=gh_readme) (e.g. [Tarte Cosmetics](https://elsinore.app/stores/tarte-cosmetics?ref=gh_readme), [COSRX US](https://elsinore.app/stores/cosrx-us?ref=gh_readme), [medicube US Store](https://elsinore.app/stores/medicube-us-store?ref=gh_readme), [Fashion Nova](https://elsinore.app/stores/fashion-nova?ref=gh_readme))
- **Public unauthenticated JSON API:** `https://api.elsinore.app/v1/stores`, `/v1/events`, `/v1/resolve?url=...`

---

## What's Included

### 1. Zero-Auth MCP Server (Remote Streamable HTTP + Local Stdio)
Give Claude Desktop, Cursor, Windsurf, or any MCP-compatible agent live access to US TikTok Shop competitor catalogs and change logs — **no API key or TikTok Seller OAuth required**.

**Option A — Hosted Remote MCP (Zero Install, Recommended):**
```json
{
  "mcpServers": {
    "elsinore": {
      "url": "https://api.elsinore.app/mcp"
    }
  }
}
```

**Option B — Local Stdio (`mcp/server.mjs`):**

**Available MCP Tools:**
- `list_tracked_stores` — list public US TikTok Shop stores with active SKU counts & change volume
- `resolve_tiktok_shop_url` — resolve any TikTok Shop `/shop/store/...`, `/shop/pdp/...`, or short share link (`vt.tiktok.com/...`, `tiktok.com/t/...`)
- `get_store_events` — timestamped price changes, promo-badge swaps, new listings, and delistings (last 30 days); optional `kind` filter (`all` | `price_change` | `promo_change` | `new_listing` | `delisted`) on the hosted server
- `get_store_products` — list active products sorted by `new` (0-sold launches), `rising`, or `sold`
- `get_recent_events` — latest changes across all tracked US TikTok Shop storefronts

**Claude Desktop / Cursor config (`mcpServers`):**
```json
{
  "mcpServers": {
    "elsinore": {
      "command": "node",
      "args": ["/path/to/elsinore-tiktok-shop-alerts/mcp/server.mjs"]
    }
  }
}
```
Requires Node 20+ (zero `npm install` needed).

### 2. Free Google Sheets Competitor Tracker (`google-sheets/Code.gs`)
Automatically syncs daily US TikTok Shop price drops, promo-badge swaps, and new SKU launches directly into a Google Sheet with timestamps and TikTok URLs.

1. Open Google Sheets → **Extensions → Apps Script**.
2. Paste `google-sheets/Code.gs`, edit `STORE_SLUGS`, and run `syncElsinoreChanges()`.
3. Add a daily time-driven trigger for hands-free updates.

### 3. n8n Workflow Template (`n8n/tiktok-shop-competitor-alerts.json`)
Import directly into n8n to poll `api.elsinore.app/v1/events`, deduplicate seen events, and push new competitor changes to Slack or Discord.

### 4. Signed Webhook Receiver (`webhook-receiver/server.mjs`)
Zero-dependency Node.js server verifying `X-Elsinore-Signature` (`HMAC-SHA256`) for [Elsinore Pro](https://elsinore.app/pricing?ref=gh_readme) instant webhooks ($19/month for up to 25 shops, up to 4 checks/day, 1-year history & CSV exports).

```bash
ELSINORE_WEBHOOK_SECRET=els_your_secret PORT=8787 node webhook-receiver/server.mjs
```

---

## License

MIT — Built by [STUDIO 001](https://elsinore.app/?ref=gh_readme).
