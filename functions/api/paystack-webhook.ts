import {
  escapeHtml,
  generateId,
  jsonResponse,
  sendStaffEmail,
  timingSafeEqual,
} from '../_shared/http';
import type { PagesHandler } from '../_shared/types';

type PaystackCustomField = {
  display_name?: string;
  variable_name?: string;
  value?: string;
};

type PaystackChargeData = {
  id?: number | string;
  reference?: string;
  amount?: number;
  currency?: string;
  channel?: string;
  status?: string;
  paid_at?: string;
  customer?: {
    email?: string;
    first_name?: string | null;
    last_name?: string | null;
  };
  metadata?: {
    donor_name?: string;
    designation?: string;
    selected_currency?: string;
    selected_amount?: number;
    custom_fields?: PaystackCustomField[];
    [key: string]: unknown;
  };
};

type PaystackWebhookEvent = {
  event?: string;
  data?: PaystackChargeData;
};

async function computeHmacSha512Hex(secret: string, payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-512' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

function readCustomField(
  fields: PaystackCustomField[] | undefined,
  variableName: string,
): string | null {
  if (!Array.isArray(fields)) return null;
  const match = fields.find((f) => f.variable_name === variableName);
  return typeof match?.value === 'string' && match.value.trim() ? match.value.trim() : null;
}

export const onRequestPost: PagesHandler = async ({ request, env, waitUntil }) => {
  const secret = env.PAYSTACK_SECRET_KEY?.trim();
  if (!secret) {
    console.error('PAYSTACK_SECRET_KEY is not configured.');
    return jsonResponse({ ok: false, error: 'Webhook not configured.' }, 500);
  }

  const signature = request.headers.get('x-paystack-signature')?.trim().toLowerCase() ?? '';
  if (!signature) {
    return jsonResponse({ ok: false, error: 'Missing signature.' }, 401);
  }

  const rawBody = await request.text();
  const expected = await computeHmacSha512Hex(secret, rawBody);
  if (!timingSafeEqual(signature, expected)) {
    return jsonResponse({ ok: false, error: 'Invalid signature.' }, 401);
  }

  let event: PaystackWebhookEvent;
  try {
    event = JSON.parse(rawBody) as PaystackWebhookEvent;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  // Acknowledge non-charge events so Paystack does not retry them.
  if (event.event !== 'charge.success' || !event.data) {
    return jsonResponse({ ok: true, ignored: true });
  }

  const d = event.data;
  const reference = typeof d.reference === 'string' ? d.reference.trim() : '';
  const email = typeof d.customer?.email === 'string' ? d.customer.email.trim() : '';
  const amountSubunit = typeof d.amount === 'number' ? Math.round(d.amount) : 0;
  const currency = typeof d.currency === 'string' ? d.currency.toUpperCase() : 'KES';

  if (!reference || !email || amountSubunit <= 0) {
    return jsonResponse({ ok: false, error: 'Incomplete charge data.' }, 400);
  }

  const meta = d.metadata;
  const fullNameFromCustomer = [d.customer?.first_name, d.customer?.last_name]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .join(' ')
    .trim();

  const donorName =
    (typeof meta?.donor_name === 'string' && meta.donor_name.trim()) ||
    readCustomField(meta?.custom_fields, 'donor_name') ||
    fullNameFromCustomer ||
    'Anonymous Donor';

  const designation =
    (typeof meta?.designation === 'string' && meta.designation.trim()) ||
    readCustomField(meta?.custom_fields, 'designation') ||
    'Where most needed (General Fund)';

  const selectedCurrency =
    typeof meta?.selected_currency === 'string' ? meta.selected_currency.toUpperCase() : currency;
  const selectedAmount =
    typeof meta?.selected_amount === 'number' ? meta.selected_amount : amountSubunit / 100;
  const amountMajor = amountSubunit / 100;
  const channel = typeof d.channel === 'string' ? d.channel : 'unknown';
  const paidAt = typeof d.paid_at === 'string' ? d.paid_at : new Date().toISOString();
  const paystackId = d.id != null ? String(d.id) : null;

  let isNewRecord = true;

  if (env.DB) {
    try {
      const id = generateId('DON');
      const res = await env.DB.prepare(
        `INSERT OR IGNORE INTO donations (
          id, reference, paystack_id, amount_subunit, amount_major, currency,
          selected_currency, selected_amount, channel, donor_name, donor_email,
          designation, status, paid_at, raw_metadata
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(
          id,
          reference,
          paystackId,
          amountSubunit,
          amountMajor,
          currency,
          selectedCurrency,
          selectedAmount,
          channel,
          donorName,
          email,
          designation,
          d.status ?? 'success',
          paidAt,
          meta ? JSON.stringify(meta) : null,
        )
        .run();

      // If reference already existed (Paystack webhook retry), skip duplicate email alert.
      isNewRecord = (res.meta.changes ?? 0) > 0;
    } catch (err) {
      console.error('D1 donation insert failed:', err);
      return jsonResponse({ ok: false, error: 'Database write failed.' }, 500);
    }
  }

  if (isNewRecord) {
    const formattedCharged = `${currency} ${amountMajor.toLocaleString('en-US', {
      maximumFractionDigits: 2,
    })}`;
    const subject = `Donation Received: ${formattedCharged} from ${donorName}`;
    const text = [
      `A verified Paystack donation was received on vijanaempowerment.org`,
      ``,
      `Reference: ${reference}`,
      `Donor: ${donorName} (${email})`,
      `Amount Charged: ${formattedCharged}`,
      `Selected Currency: ${selectedCurrency} ${selectedAmount}`,
      `Channel: ${channel}`,
      `Designation: ${designation}`,
      `Paid At: ${paidAt}`,
    ].join('\n');

    const html = `
      <div style="font-family:sans-serif;max-width:560px;color:#120d0b;">
        <h2 style="margin:0 0 12px;color:#9a1e14;">Verified Donation Received</h2>
        <table style="width:100%;border-collapse:collapse;border:1px solid #120d0b;">
          <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:bold;">Reference</td><td style="padding:8px 12px;border-bottom:1px solid #ddd;">${escapeHtml(reference)}</td></tr>
          <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:bold;">Donor</td><td style="padding:8px 12px;border-bottom:1px solid #ddd;">${escapeHtml(donorName)} (${escapeHtml(email)})</td></tr>
          <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:bold;">Amount Charged</td><td style="padding:8px 12px;border-bottom:1px solid #ddd;"><strong>${escapeHtml(formattedCharged)}</strong></td></tr>
          <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:bold;">Channel</td><td style="padding:8px 12px;border-bottom:1px solid #ddd;">${escapeHtml(channel)}</td></tr>
          <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:bold;">Designation</td><td style="padding:8px 12px;border-bottom:1px solid #ddd;">${escapeHtml(designation)}</td></tr>
          <tr><td style="padding:8px 12px;font-weight:bold;">Paid At</td><td style="padding:8px 12px;">${escapeHtml(paidAt)}</td></tr>
        </table>
      </div>
    `;

    waitUntil(sendStaffEmail(env, { subject, html, text, replyTo: email }));
  }

  return jsonResponse({ ok: true, reference });
};
