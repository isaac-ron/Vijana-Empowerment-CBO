import { escapeHtml, generateId, jsonResponse, sendStaffEmail } from '../_shared/http';
import type { PagesHandler } from '../_shared/types';

type EnrollPayload = {
  name?: unknown;
  phone?: unknown;
  age?: unknown;
  program?: unknown;
  interest?: unknown;
  website?: unknown;
};

const PHONE_REGEX = /^[+\d][\d\s\-()]{6,24}$/;

export const onRequestPost: PagesHandler = async ({ request, env, waitUntil }) => {
  let body: EnrollPayload;
  try {
    body = (await request.json()) as EnrollPayload;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body.' }, 400);
  }

  // Honeypot trap for spam bots — pretend success without persisting or emailing.
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return jsonResponse({ ok: true, id: 'ENR-OK' }, 200);
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const program = typeof body.program === 'string' ? body.program.trim() : '';
  const interest = typeof body.interest === 'string' ? body.interest.trim() : '';
  const ageNum = typeof body.age === 'number' ? body.age : Number(body.age);

  if (name.length < 2 || name.length > 120) {
    return jsonResponse({ ok: false, error: 'Please enter your full name.' }, 400);
  }
  if (!PHONE_REGEX.test(phone)) {
    return jsonResponse({ ok: false, error: 'Please enter a valid phone number.' }, 400);
  }
  if (!Number.isInteger(ageNum) || ageNum < 16 || ageNum > 50) {
    return jsonResponse({ ok: false, error: 'Age must be between 16 and 50.' }, 400);
  }
  if (program.length < 2 || program.length > 100) {
    return jsonResponse({ ok: false, error: 'Missing program name.' }, 400);
  }
  if (interest.length < 2 || interest.length > 120) {
    return jsonResponse({ ok: false, error: 'Please select a primary interest.' }, 400);
  }

  if (!env.DB) {
    return jsonResponse(
      { ok: false, error: 'Enrollment database is not configured yet.' },
      503,
    );
  }

  const id = generateId('ENR');

  try {
    await env.DB.prepare(
      `INSERT INTO enrollments (id, full_name, phone, age, program, primary_interest, status)
       VALUES (?, ?, ?, ?, ?, ?, 'NEW')`,
    )
      .bind(id, name, phone, ageNum, program, interest)
      .run();
  } catch (err) {
    console.error('D1 enrollment insert failed:', err);
    return jsonResponse(
      { ok: false, error: 'Could not save your application. Please try again.' },
      500,
    );
  }

  const subject = `New Enrolment Application: ${name} (${program})`;
  const text = [
    `New training application received on vijanaempowerment.org`,
    ``,
    `Reference: ${id}`,
    `Full Name: ${name}`,
    `Phone: ${phone}`,
    `Age: ${ageNum}`,
    `Program: ${program}`,
    `Primary Interest: ${interest}`,
  ].join('\n');

  const html = `
    <div style="font-family:sans-serif;max-width:560px;color:#120d0b;">
      <h2 style="margin:0 0 12px;color:#9a1e14;">New Training Application</h2>
      <p style="margin:0 0 16px;">A prospective trainee submitted an application on <strong>vijanaempowerment.org</strong>.</p>
      <table style="width:100%;border-collapse:collapse;border:1px solid #120d0b;">
        <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:bold;">Reference</td><td style="padding:8px 12px;border-bottom:1px solid #ddd;">${escapeHtml(id)}</td></tr>
        <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:bold;">Full Name</td><td style="padding:8px 12px;border-bottom:1px solid #ddd;">${escapeHtml(name)}</td></tr>
        <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:bold;">Phone</td><td style="padding:8px 12px;border-bottom:1px solid #ddd;">${escapeHtml(phone)}</td></tr>
        <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:bold;">Age</td><td style="padding:8px 12px;border-bottom:1px solid #ddd;">${ageNum}</td></tr>
        <tr><td style="padding:8px 12px;border-bottom:1px solid #ddd;font-weight:bold;">Program</td><td style="padding:8px 12px;border-bottom:1px solid #ddd;">${escapeHtml(program)}</td></tr>
        <tr><td style="padding:8px 12px;font-weight:bold;">Primary Interest</td><td style="padding:8px 12px;">${escapeHtml(interest)}</td></tr>
      </table>
    </div>
  `;

  waitUntil(sendStaffEmail(env, { subject, html, text }));

  return jsonResponse({ ok: true, id }, 201);
};
