/**
 * Free Google Sheets US TikTok Shop Competitor Price & New-SKU Tracker
 * Powered by Elsinore's public unauthenticated API (https://elsinore.app/?ref=gsheets_oss).
 *
 * Setup (2 minutes):
 * 1. Open Google Sheets -> Extensions -> Apps Script.
 * 2. Paste this file and set STORE_SLUGS below (any slug from https://elsinore.app/stores).
 * 3. Run syncElsinoreChanges() once to grant UrlFetchApp permission.
 * 4. Optional: Triggers -> Add Trigger -> syncElsinoreChanges -> Time-driven -> Day timer.
 */

const API_BASE = "https://api.elsinore.app";
const STORE_SLUGS = ["tarte-cosmetics", "cosrx-us", "medicube-us-store", "feelingirl-llc"];
const SHEET_NAME = "TikTok Shop Changes";

function syncElsinoreChanges() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(["Event ID", "Detected (UTC)", "Shop", "Kind", "Product Title", "Summary", "TikTok URL", "Elsinore Page"]);
    sheet.setFrozenRows(1);
  }

  const existingIds = new Set();
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const vals = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    vals.forEach((r) => existingIds.add(String(r[0])));
  }

  const newRows = [];
  for (const slug of STORE_SLUGS) {
    const storeRes = UrlFetchApp.fetch(`${API_BASE}/v1/stores/by-slug/${encodeURIComponent(slug)}`, { muteHttpExceptions: true });
    if (storeRes.getResponseCode() !== 200) continue;
    const store = JSON.parse(storeRes.getContentText()).store;
    if (!store || !store.seller_id) continue;

    const evRes = UrlFetchApp.fetch(`${API_BASE}/v1/stores/${encodeURIComponent(store.seller_id)}/events?limit=50`, { muteHttpExceptions: true });
    if (evRes.getResponseCode() !== 200) continue;
    const events = JSON.parse(evRes.getContentText()).events || [];

    for (const ev of events) {
      if (existingIds.has(String(ev.id))) continue;
      const d = ev.data || {};
      let summary = "";
      if (ev.kind === "price_change") {
        const from = d.from_cents != null ? `$${(d.from_cents / 100).toFixed(2)}` : "?";
        const to = d.to_cents != null ? `$${(d.to_cents / 100).toFixed(2)}` : "?";
        summary = `${from} -> ${to}${d.discount_to ? ` (${d.discount_to} off)` : ""}`;
      } else if (ev.kind === "promo_change") {
        const parts = [];
        if (d.added && d.added.length) parts.push(`+${d.added.join(", ")}`);
        if (d.removed && d.removed.length) parts.push(`-${d.removed.join(", ")}`);
        summary = parts.join(" / ");
      } else if (ev.kind === "new_listing") {
        const price = d.sale_price_cents != null ? `$${(d.sale_price_cents / 100).toFixed(2)}` : "";
        summary = `New SKU ${price}${d.sold_count != null ? ` (${d.sold_count} sold)` : ""}`.trim();
      } else {
        summary = ev.kind;
      }

      newRows.push([
        String(ev.id),
        ev.detected_at,
        store.shop_name || slug,
        ev.kind,
        d.title || "",
        summary,
        d.url || "",
        `https://elsinore.app/stores/${slug}?ref=gsheets_oss`,
      ]);
      existingIds.add(String(ev.id));
    }
  }

  if (newRows.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, newRows.length, newRows[0].length).setValues(newRows);
  }
  Logger.log(`Added ${newRows.length} new TikTok Shop competitor changes.`);
}
