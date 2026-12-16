import type { Tables } from "@/integrations/supabase/types";

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

const escapeHtml = (value: unknown) => String(value ?? "")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

export function downloadInvoice(invoice: Tables<"invoices">) {
  const balance = Math.max(0, Number(invoice.amount) - Number(invoice.amount_paid));
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Invoice ${escapeHtml(invoice.number)} — Sparx Apparels</title>
<style>body{font-family:Arial,sans-serif;color:#080820;max-width:800px;margin:40px auto;padding:24px;line-height:1.5}header{display:flex;justify-content:space-between;gap:24px;border-bottom:3px solid #d9360b;padding-bottom:24px}h1{margin:0;font-size:32px}dl{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:32px 0}dt{font-size:12px;text-transform:uppercase;color:#777}dd{margin:4px 0 0;font-weight:600}table{width:100%;border-collapse:collapse;margin-top:28px}th,td{text-align:left;padding:14px;border-bottom:1px solid #ddd}th{font-size:12px;text-transform:uppercase;color:#777}.total{font-size:22px;font-weight:700}.note{margin-top:40px;color:#777;font-size:13px}button{background:#d9360b;color:white;border:0;border-radius:999px;padding:12px 20px;font-weight:600;cursor:pointer}@media print{button{display:none}body{margin:0}}</style></head>
<body><header><div><h1>sparx</h1><div>Apparels</div></div><div><h2>Invoice ${escapeHtml(invoice.number)}</h2><div>Status: ${escapeHtml(invoice.status)}</div></div></header>
<dl><div><dt>Issue date</dt><dd>${escapeHtml(new Date(invoice.created_at).toLocaleDateString("en-GB"))}</dd></div><div><dt>Due date</dt><dd>${escapeHtml(invoice.due_date ?? "Not specified")}</dd></div><div><dt>Currency</dt><dd>${escapeHtml(invoice.currency)}</dd></div></dl>
<table><thead><tr><th>Description</th><th>Amount</th><th>Paid</th><th>Balance</th></tr></thead><tbody><tr><td>Apparel manufacturing services</td><td>${escapeHtml(invoice.currency)} ${Number(invoice.amount).toFixed(2)}</td><td>${escapeHtml(invoice.currency)} ${Number(invoice.amount_paid).toFixed(2)}</td><td class="total">${escapeHtml(invoice.currency)} ${balance.toFixed(2)}</td></tr></tbody></table>
<p class="note">This invoice was downloaded from the Sparx Apparels client portal. For billing questions, contact the Sparx team through the website.</p>
<p><button onclick="window.print()">Print or save as PDF</button></p></body></html>`;
  downloadBlob(new Blob([html], { type: "text/html;charset=utf-8" }), `sparx-invoice-${invoice.number.replace(/[^a-z0-9_-]/gi, "-")}.html`);
}
