# Elsinore — US TikTok Shop Competitor Price & New-Product Alert Toolkit

Open-source MCP server, Google Sheets tracker, n8n workflow template, and signed webhook receiver for **[Elsinore](https://elsinore.app/?ref=gh_oss)** — the US TikTok Shop competitor price, promotion, and new-product tracker.

Every change includes an **exact check timestamp** and a **direct TikTok Shop source link**. Zero estimated GMV or guessed revenue.

- **Web app (Free for up to 3 shops, no card):** [elsinore.app](https://elsinore.app/?ref=gh_oss)
- **Live public indexes:** [Price drops & promo swaps](https://elsinore.app/price-drops?ref=gh_oss) · [New product launches](https://elsinore.app/new-products?ref=gh_oss) · [Atom feed](https://elsinore.app/feed.xml)
- **Live public store pages:** [elsinore.app/stores](https://elsinore.app/stores?ref=gh_oss) (e.g. [Tarte Cosmetics](https://elsinore.app/stores/tarte-cosmetics?ref=gh_oss), [COSRX US](https://elsinore.app/stores/cosrx-us?ref=gh_oss), [medicube US Store](https://elsinore.app/stores/medicube-us-store?ref=gh_oss), [Fashion Nova](https://elsinore.app/stores/fashion-nova?ref=gh_oss))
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
- `get_store_events` — timestamped price changes, promo-badge swaps, new listings, and delistings (last 30 days)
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
Zero-dependency Node.js server verifying `X-Elsinore-Signature` (`HMAC-SHA256`) for [Elsinore Pro](https://elsinore.app/pricing?ref=gh_oss) instant webhooks ($19/month for up to 25 shops, up to 4 checks/day, 1-year history & CSV exports).

```bash
ELSINORE_WEBHOOK_SECRET=els_your_secret PORT=8787 node webhook-receiver/server.mjs
```

---

## License

MIT — Built by [STUDIO 001](https://elsinore.app/?ref=gh_oss).
