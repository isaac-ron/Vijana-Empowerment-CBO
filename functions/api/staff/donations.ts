import { isStaffAuthorized, jsonResponse, toCsv } from '../../_shared/http';
import type { PagesHandler } from '../../_shared/types';

type DonationRow = {
  id: string;
  reference: string;
  amount_major: number;
  currency: string;
  selected_currency: string | null;
  selected_amount: number | null;
  channel: string | null;
  donor_name: string | null;
  donor_email: string;
  designation: string | null;
  status: string;
  paid_at: string | null;
  created_at: string;
};

export const onRequestGet: PagesHandler = async ({ request, env }) => {
  if (!isStaffAuthorized(request, env)) {
    return jsonResponse({ ok: false, error: 'Unauthorized.' }, 401);
  }
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database not configured.' }, 503);
  }

  const url = new URL(request.url);
  const format = url.searchParams.get('format')?.trim().toLowerCase();

  const res = await env.DB.prepare(
    `SELECT id, reference, amount_major, currency, selected_currency, selected_amount,
            channel, donor_name, donor_email, designation, status, paid_at, created_at
     FROM donations
     ORDER BY created_at DESC
     LIMIT 500`,
  ).all<DonationRow>();

  const rows = res.results ?? [];

  if (format === 'csv') {
    const csv = toCsv(
      [
        'ID',
        'Reference',
        'Donor Name',
        'Donor Email',
        'Amount Charged',
        'Currency',
        'Selected Amount',
        'Selected Currency',
        'Channel',
        'Designation',
        'Status',
        'Paid At',
      ],
      rows.map((r) => [
        r.id,
        r.reference,
        r.donor_name ?? '',
        r.donor_email,
        r.amount_major,
        r.currency,
        r.selected_amount ?? '',
        r.selected_currency ?? '',
        r.channel ?? '',
        r.designation ?? '',
        r.status,
        r.paid_at ?? r.created_at,
      ]),
    );
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="vijana-donations.csv"',
        'Cache-Control': 'no-store',
      },
    });
  }

  const totalsByCurrency: Record<string, number> = {};
  for (const r of rows) {
    totalsByCurrency[r.currency] = (totalsByCurrency[r.currency] ?? 0) + r.amount_major;
  }

  return jsonResponse({
    ok: true,
    count: rows.length,
    totalsByCurrency,
    donations: rows,
  });
};
