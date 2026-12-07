import { formatMoney } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locales";
import type { MenuOrderItemRecord, MenuOrderRecord } from "@/modules/orders/queries";

export type ReceiptPrintLabels = {
  orderCode: string;
  cash: string;
  customer: string;
  tableNumber: string;
  note: string;
  address: string;
  items: string;
  subtotal: string;
  discount: string;
  delivery: string;
  tvaLine: string;
  taxesLine: string;
  total: string;
  thankYou: string;
  fulfillmentDelivery: string;
  fulfillmentDineIn: string;
  fulfillmentTakeaway: string;
};

type PrintReceiptInput = {
  order: MenuOrderRecord;
  locale: Locale;
  currency: string;
  businessName?: string | null;
  labels: ReceiptPrintLabels;
};

let activePrintFrame: HTMLIFrameElement | null = null;

/** Prints a narrow thermal-style receipt (≈80mm) via a hidden iframe — no popup window. */
export function printOrderReceipt(input: PrintReceiptInput): void {
  if (typeof window === "undefined") return;

  const { order, locale, currency, labels } = input;
  const businessName = (input.businessName ?? order.businessName ?? "").trim();
  const fulfillment =
    order.fulfillment === "delivery"
      ? labels.fulfillmentDelivery
      : order.fulfillment === "takeaway"
        ? labels.fulfillmentTakeaway
        : labels.fulfillmentDineIn;

  const address =
    order.deliveryAddressSnapshot && typeof order.deliveryAddressSnapshot === "object"
      ? (order.deliveryAddressSnapshot as {
          label?: string;
          line1?: string;
          notes?: string | null;
        })
      : null;

  const addressLine = address
    ? [address.label, address.line1].filter(Boolean).join(": ")
    : "";

  const when = formatWhen(order.createdAt, locale);
  const dir = locale === "ar" ? "rtl" : "ltr";

  const itemRows = order.items
    .map((item) => {
      const options = parseItemOptions(item);
      const lineTotal = formatMoney(item.unitPriceCents * item.quantity, currency, locale);
      const optionHtml =
        options.length > 0
          ? `<div class="opts">${escapeHtml(options.join(" · "))}</div>`
          : "";
      return `<tr>
        <td class="qty">${item.quantity}×</td>
        <td class="name"><div>${escapeHtml(item.name)}</div>${optionHtml}</td>
        <td class="price">${escapeHtml(lineTotal)}</td>
      </tr>`;
    })
    .join("");

  const moneyRows: string[] = [
    moneyRow(labels.subtotal, formatMoney(order.subtotalCents, currency, locale)),
  ];
  if (order.discountCents > 0) {
    const discountLabel = order.couponCode
      ? `${labels.discount} (${order.couponCode})`
      : labels.discount;
    moneyRows.push(
      moneyRow(discountLabel, `-${formatMoney(order.discountCents, currency, locale)}`),
    );
  }
  if (order.deliveryFeeCents > 0) {
    moneyRows.push(
      moneyRow(labels.delivery, formatMoney(order.deliveryFeeCents, currency, locale)),
    );
  }
  if (order.tvaCents > 0) {
    moneyRows.push(moneyRow(labels.tvaLine, formatMoney(order.tvaCents, currency, locale)));
  }
  if (order.taxes.length > 0) {
    for (const tax of order.taxes) {
      moneyRows.push(moneyRow(tax.name, formatMoney(tax.amountCents, currency, locale)));
    }
  } else if (order.taxCents > 0) {
    moneyRows.push(moneyRow(labels.taxesLine, formatMoney(order.taxCents, currency, locale)));
  }

  const html = `<!DOCTYPE html>
<html lang="${locale}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(labels.orderCode)} #${escapeHtml(order.publicCode)}</title>
  <style>
    @page { size: 80mm auto; margin: 2mm; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #fff;
      color: #000;
      font-family: "Courier New", Courier, ui-monospace, monospace;
      font-size: 12px;
      line-height: 1.35;
    }
    .ticket {
      width: 72mm;
      max-width: 100%;
      margin: 0 auto;
      padding: 2mm 1mm 4mm;
    }
    .center { text-align: center; }
    .muted { color: #222; }
    .shop {
      font-size: 15px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }
    .code {
      margin-top: 4px;
      font-size: 18px;
      font-weight: 900;
      letter-spacing: 0.04em;
    }
    .rule {
      border: 0;
      border-top: 1px dashed #000;
      margin: 8px 0;
    }
    .meta { margin: 0; }
    .meta div { margin: 2px 0; }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    td {
      vertical-align: top;
      padding: 3px 0;
    }
    .qty {
      width: 1.6rem;
      white-space: nowrap;
      font-weight: 700;
    }
    .name { padding-inline: 4px; word-break: break-word; }
    .opts {
      margin-top: 1px;
      font-size: 10px;
      opacity: 0.85;
    }
    .price {
      width: 5.5rem;
      text-align: end;
      white-space: nowrap;
      font-weight: 700;
    }
    .totals td { padding: 2px 0; }
    .totals .label { text-align: start; }
    .totals .value { text-align: end; white-space: nowrap; font-weight: 700; }
    .grand td {
      padding-top: 6px;
      font-size: 14px;
      font-weight: 900;
    }
    .thanks {
      margin-top: 10px;
      font-size: 11px;
      font-weight: 700;
    }
    @media print {
      html, body { width: 80mm; }
      .ticket { width: 72mm; }
    }
  </style>
</head>
<body>
  <div class="ticket">
    ${businessName ? `<div class="center shop">${escapeHtml(businessName)}</div>` : ""}
    <div class="center code">${escapeHtml(labels.orderCode)} #${escapeHtml(order.publicCode)}</div>
    <div class="center muted">${escapeHtml(when)}</div>
    <hr class="rule" />
    <div class="meta">
      <div>${escapeHtml(fulfillment)}${order.tableNumber ? ` · ${escapeHtml(labels.tableNumber)} ${escapeHtml(order.tableNumber)}` : ""}</div>
      ${order.customerName ? `<div>${escapeHtml(labels.customer)}: ${escapeHtml(order.customerName)}</div>` : ""}
      ${addressLine ? `<div>${escapeHtml(labels.address)}: ${escapeHtml(addressLine)}</div>` : ""}
      <div>${escapeHtml(labels.cash)}</div>
      ${order.customerNote ? `<div>${escapeHtml(labels.note)}: ${escapeHtml(order.customerNote)}</div>` : ""}
    </div>
    <hr class="rule" />
    <div class="muted" style="font-weight:700;margin-bottom:4px">${escapeHtml(labels.items)}</div>
    <table>
      <tbody>${itemRows}</tbody>
    </table>
    <hr class="rule" />
    <table class="totals">
      <tbody>
        ${moneyRows.join("")}
        <tr class="grand">
          <td class="label">${escapeHtml(labels.total)}</td>
          <td class="value">${escapeHtml(formatMoney(order.totalCents, currency, locale))}</td>
        </tr>
      </tbody>
    </table>
    <div class="center thanks">${escapeHtml(labels.thankYou)}</div>
  </div>
</body>
</html>`;

  printViaHiddenIframe(html);
}

function moneyRow(label: string, value: string): string {
  return `<tr>
    <td class="label">${escapeHtml(label)}</td>
    <td class="value">${escapeHtml(value)}</td>
  </tr>`;
}

function printViaHiddenIframe(html: string): void {
  // Replace any previous print frame so Cancel/close never leaves a blank window around.
  if (activePrintFrame) {
    activePrintFrame.remove();
    activePrintFrame = null;
  }

  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.setAttribute("title", "receipt-print");
  iframe.style.cssText =
    "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;pointer-events:none;";
  document.body.appendChild(iframe);
  activePrintFrame = iframe;

  const frameWindow = iframe.contentWindow;
  const doc = iframe.contentDocument ?? frameWindow?.document;
  if (!frameWindow || !doc) {
    iframe.remove();
    activePrintFrame = null;
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  let printed = false;
  const cleanup = () => {
    window.setTimeout(() => {
      if (activePrintFrame === iframe) {
        iframe.remove();
        activePrintFrame = null;
      }
    }, 300);
  };

  const runPrint = () => {
    if (printed) return;
    printed = true;
    const onAfterPrint = () => {
      frameWindow.removeEventListener("afterprint", onAfterPrint);
      cleanup();
    };
    frameWindow.addEventListener("afterprint", onAfterPrint);
    // Fallback if afterprint is not fired (some browsers on Cancel).
    window.setTimeout(cleanup, 60_000);
    try {
      frameWindow.focus();
      frameWindow.print();
    } catch {
      cleanup();
    }
  };

  // document.write + close usually leaves the document complete; wait a tick for layout.
  if (doc.readyState === "complete") {
    window.setTimeout(runPrint, 50);
  } else {
    iframe.addEventListener("load", () => window.setTimeout(runPrint, 50), { once: true });
  }
}

function parseItemOptions(item: MenuOrderItemRecord): string[] {
  const snapshot = item.optionsSnapshot;
  if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) return [];
  const data = snapshot as {
    variantName?: string | null;
    addons?: Array<{ name?: string | null }>;
  };
  const labels: string[] = [];
  if (data.variantName) labels.push(data.variantName);
  for (const addon of data.addons ?? []) {
    if (addon?.name) labels.push(addon.name);
  }
  return labels;
}

function formatWhen(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
