#!/usr/bin/env node
/**
 * Elsinore MCP Server (stdio JSON-RPC 2.0, zero external dependencies, Node 20+).
 *
 * Exposes Elsinore's public, unauthenticated US TikTok Shop competitor tracking API
 * (https://api.elsinore.app/v1/*) as Model Context Protocol (MCP) tools so Claude,
 * Cursor, Windsurf, and custom agents can query verified price drops, promo swaps,
 * and 0-sold new product launches with timestamps and direct TikTok Shop URLs.
 */

import readline from "node:readline";

const API = (process.env.ELSINORE_API_BASE || "https://api.elsinore.app").replace(/\/+$/, "");
const SITE = "https://elsinore.app";

// MCP tool annotations: every tool only reads public Elsinore data.
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

const TOOLS = [
  {
    name: "list_tracked_stores",
    description:
      "List public US TikTok Shop storefronts tracked by Elsinore, including seller_id, slug, shop_name, active_products, and recent public change counts.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { title: "List tracked TikTok Shop stores", ...READ_ONLY },
  },
  {
    name: "resolve_tiktok_shop_url",
    description:
      "Resolve a pasted US TikTok Shop store URL, product PDP URL (/shop/pdp/...), or TikTok short share link (tiktok.com/t/..., vt.tiktok.com/...) into a seller_id and tracked Elsinore store slug.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "TikTok Shop store URL, product URL, or short share link" },
      },
      required: ["url"],
      additionalProperties: false,
    },
    annotations: { title: "Resolve a TikTok Shop link to a seller", ...READ_ONLY, openWorldHint: true },
  },
  {
    name: "get_store_events",
    description:
      "Get timestamped public changes (new_listing, price_change, promo_change, sales_jump, delisted, relisted) for a tracked US TikTok Shop store over the last 30 days, with direct TikTok product URLs.",
    inputSchema: {
      type: "object",
      properties: {
        seller_id: { type: "string", description: "Numeric TikTok Shop seller_id (or pass slug instead)" },
        slug: { type: "string", description: "Elsinore store slug, e.g. 'tarte-cosmetics' or 'cosrx-us'" },
        limit: { type: "integer", minimum: 1, maximum: 200, default: 50, description: "Maximum number of events to return, newest first." },
      },
      additionalProperties: false,
    },
    annotations: { title: "Get a store's recent changes", ...READ_ONLY },
  },
  {
    name: "get_store_products",
    description:
      "List active products for a tracked US TikTok Shop store sorted by newest listings ('new'), fastest rising ('rising'), or highest cumulative sold count ('sold').",
    inputSchema: {
      type: "object",
      properties: {
        seller_id: { type: "string", description: "Numeric TikTok Shop seller_id (or pass slug instead)" },
        slug: { type: "string", description: "Elsinore store slug, e.g. 'medicube-us-store'" },
        sort: { type: "string", enum: ["new", "rising", "sold"], default: "new", description: "'new' = newest listings, 'rising' = highest recent daily sales rate, 'sold' = highest cumulative sold count." },
        limit: { type: "integer", minimum: 1, maximum: 200, default: 25, description: "Maximum number of products to return." },
      },
      additionalProperties: false,
    },
    annotations: { title: "List a store's products", ...READ_ONLY },
  },
  {
    name: "get_recent_events",
    description:
      "Get the latest verified US TikTok Shop competitor changes across all public stores tracked by Elsinore (price drops, discount swaps, new SKU launches).",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "integer", minimum: 1, maximum: 200, default: 50, description: "Maximum number of events to return, newest first." },
      },
      additionalProperties: false,
    },
    annotations: { title: "Get recent changes across all stores", ...READ_ONLY },
  },
];

async function fetchJson(path) {
  const res = await fetch(`${API}${path}`, { headers: { accept: "application/json", "user-agent": "elsinore-mcp/1.0.0" } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Elsinore API ${res.status}: ${JSON.stringify(data)}`);
  return data;
}

async function resolveSellerId(args) {
  if (args?.seller_id && /^\d{5,25}$/.test(String(args.seller_id))) return { seller_id: String(args.seller_id), slug: args.slug || null };
  if (args?.slug) {
    const out = await fetchJson(`/v1/stores/by-slug/${encodeURIComponent(String(args.slug))}`);
    if (out?.store?.seller_id) return { seller_id: out.store.seller_id, slug: out.store.slug };
  }
  throw new Error("Provide a valid numeric seller_id or tracked store slug (call list_tracked_stores first).");
}

async function callTool(name, args = {}) {
  switch (name) {
    case "list_tracked_stores": {
      const data = await fetchJson("/v1/stores");
      return {
        source: `${SITE}/stores?ref=mcp_oss`,
        count: (data.stores || []).length,
        stores: (data.stores || []).map((s) => ({
          seller_id: s.seller_id,
          slug: s.slug,
          shop_name: s.shop_name,
          active_products: s.active_products,
          public_changes: s.public_changes,
          last_crawl_at: s.last_crawl_at,
          page_url: s.slug ? `${SITE}/stores/${s.slug}?ref=mcp_oss` : null,
        })),
      };
    }
    case "resolve_tiktok_shop_url": {
      if (!args?.url) throw new Error("url is required");
      const data = await fetchJson(`/v1/resolve?url=${encodeURIComponent(String(args.url))}`);
      return {
        ...data,
        ...(data.slug ? { page_url: `${SITE}/stores/${data.slug}?ref=mcp_oss` } : {}),
      };
    }
    case "get_store_events": {
      const { seller_id, slug } = await resolveSellerId(args);
      const limit = Math.min(200, Math.max(1, Number(args.limit || 50)));
      const data = await fetchJson(`/v1/stores/${encodeURIComponent(seller_id)}/events?limit=${limit}`);
      return {
        seller_id,
        ...(slug ? { page_url: `${SITE}/stores/${slug}?ref=mcp_oss` } : {}),
        note: "Public API returns up to 30 days. For 365-day history, 4x/day checks, Slack/Discord/webhook alerts, and CSV exports see https://elsinore.app/pricing?ref=mcp_oss",
        events: data.events || [],
      };
    }
    case "get_store_products": {
      const { seller_id, slug } = await resolveSellerId(args);
      const sort = ["new", "rising", "sold"].includes(args.sort) ? args.sort : "new";
      const limit = Math.min(200, Math.max(1, Number(args.limit || 25)));
      const data = await fetchJson(`/v1/stores/${encodeURIComponent(seller_id)}/products?sort=${sort}&limit=${limit}`);
      return {
        seller_id,
        sort,
        ...(slug ? { page_url: `${SITE}/stores/${slug}?ref=mcp_oss` } : {}),
        products: data.products || [],
      };
    }
    case "get_recent_events": {
      const limit = Math.min(200, Math.max(1, Number(args.limit || 50)));
      const data = await fetchJson(`/v1/events?limit=${limit}`);
      return {
        source: `${SITE}/stores?ref=mcp_oss`,
        events: data.events || [],
      };
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }
  const { id, method, params } = req;
  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "elsinore-mcp", version: "1.0.0" },
        },
      });
    } else if (method === "notifications/initialized") {
      // No response for notifications
    } else if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    } else if (method === "tools/call") {
      const out = await callTool(params?.name, params?.arguments || {});
      send({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] },
      });
    } else if (id !== undefined) {
      send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (err) {
    if (id !== undefined) {
      send({
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: `Error: ${err instanceof Error ? err.message : String(err)}` }], isError: true },
      });
    }
  }
});
