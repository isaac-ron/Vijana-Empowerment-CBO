import type { Env } from './types';

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function escapeCsvCell(value: unknown): string {
  const raw = value == null ? '' : String(value);
  // Mitigate spreadsheet formula injection when opened in Excel / Google Sheets.
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replaceAll('"', '""')}"`;
  }
  return safe;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  return lines.join('\r\n') + '\r\n';
}

export function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const aBytes = enc.encode(a);
  const bBytes = enc.encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

export function isStaffAuthorized(request: Request, env: Env): boolean {
  // 1. Preferred: Cloudflare Access Zero Trust sets this verified header at the edge.
  const cfEmail = request.headers.get('Cf-Access-Authenticated-User-Email')?.trim();
  if (cfEmail) return true;

  // 2. Fallback: Bearer token for programmatic exports or local testing.
  const token = env.STAFF_API_TOKEN?.trim();
  if (!token) return false;

  const authHeader = request.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) return false;
  const provided = authHeader.slice('Bearer '.length).trim();
  return timingSafeEqual(provided, token);
}

export async function sendStaffEmail(
  env: Env,
  payload: { subject: string; html: string; text: string; replyTo?: string },
): Promise<void> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) return;

  const to = env.NOTIFY_TO_EMAIL?.trim() || 'info@vijanaempowerment.org';
  const from = env.NOTIFY_FROM_EMAIL?.trim() || 'Vijana Empowerment <noreply@vijanaempowerment.org>';

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
        ...(payload.replyTo ? { reply_to: payload.replyTo } : {}),
      }),
    });
    if (!res.ok) {
      console.error('Resend notification failed:', res.status, await res.text());
    }
  } catch (err) {
    console.error('Resend notification error:', err);
  }
}

export function generateId(prefix: string): string {
  const ts = Date.now().toString(36).toUpperCase();
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const rand = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `${prefix}-${ts}-${rand}`;
}
