import { isStaffAuthorized, jsonResponse, toCsv } from '../../_shared/http';
import type { PagesHandler } from '../../_shared/types';

const ALLOWED_STATUSES = new Set(['NEW', 'CONTACTED', 'INTERVIEWED', 'ENROLLED', 'ARCHIVED']);

type EnrollmentRow = {
  id: string;
  full_name: string;
  phone: string;
  age: number;
  program: string;
  primary_interest: string;
  status: string;
  notes: string | null;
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
  const statusFilter = url.searchParams.get('status')?.trim().toUpperCase();
  const programFilter = url.searchParams.get('program')?.trim();
  const format = url.searchParams.get('format')?.trim().toLowerCase();

  const clauses: string[] = [];
  const params: unknown[] = [];

  if (statusFilter && ALLOWED_STATUSES.has(statusFilter)) {
    clauses.push('status = ?');
    params.push(statusFilter);
  }
  if (programFilter) {
    clauses.push('program = ?');
    params.push(programFilter);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const query = `
    SELECT id, full_name, phone, age, program, primary_interest, status, notes, created_at
    FROM enrollments
    ${where}
    ORDER BY created_at DESC
    LIMIT 500
  `;

  const stmt = env.DB.prepare(query);
  const res = await (params.length > 0 ? stmt.bind(...params) : stmt).all<EnrollmentRow>();
  const rows = res.results ?? [];

  if (format === 'csv') {
    const csv = toCsv(
      ['ID', 'Full Name', 'Phone', 'Age', 'Program', 'Primary Interest', 'Status', 'Notes', 'Created At'],
      rows.map((r) => [
        r.id,
        r.full_name,
        r.phone,
        r.age,
        r.program,
        r.primary_interest,
        r.status,
        r.notes ?? '',
        r.created_at,
      ]),
    );
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="vijana-enrollments.csv"',
        'Cache-Control': 'no-store',
      },
    });
  }

  return jsonResponse({ ok: true, count: rows.length, enrollments: rows });
};

type PatchPayload = {
  id?: unknown;
  status?: unknown;
  notes?: unknown;
};

export const onRequestPatch: PagesHandler = async ({ request, env }) => {
  if (!isStaffAuthorized(request, env)) {
    return jsonResponse({ ok: false, error: 'Unauthorized.' }, 401);
  }
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database not configured.' }, 503);
  }

  let body: PatchPayload;
  try {
    body = (await request.json()) as PatchPayload;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON.' }, 400);
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  const status = typeof body.status === 'string' ? body.status.trim().toUpperCase() : '';
  const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 1000) : null;

  if (!id) {
    return jsonResponse({ ok: false, error: 'Enrollment id is required.' }, 400);
  }
  if (!ALLOWED_STATUSES.has(status)) {
    return jsonResponse({ ok: false, error: 'Invalid status value.' }, 400);
  }

  const res = await env.DB.prepare(
    `UPDATE enrollments SET status = ?, notes = COALESCE(?, notes) WHERE id = ?`,
  )
    .bind(status, notes, id)
    .run();

  if ((res.meta.changes ?? 0) === 0) {
    return jsonResponse({ ok: false, error: 'Enrollment not found.' }, 404);
  }

  return jsonResponse({ ok: true, id, status });
};
