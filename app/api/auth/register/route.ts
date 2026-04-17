import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import getDb from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { name, email, password, role, phone } = await req.json();

  if (!name || !email || !password || !role) {
    return NextResponse.json({ error: 'Champs manquants' }, { status: 400 });
  }

  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return NextResponse.json({ error: 'Email déjà utilisé' }, { status: 409 });
  }

  const hash = await bcrypt.hash(password, 10);
  const result = db.prepare(
    'INSERT INTO users (name, email, password, role, phone) VALUES (?,?,?,?,?)'
  ).run(name, email, hash, role, phone || null);

  if (role === 'hairdresser') {
    db.prepare(
      'INSERT INTO hairdressers (user_id, travel_radius_km, base_price) VALUES (?,?,?)'
    ).run(result.lastInsertRowid, 20, 0);
  }

  const token = signToken({ userId: Number(result.lastInsertRowid), email, role, name });
  const response = NextResponse.json({ success: true, role });
  response.cookies.set('auth_token', token, { httpOnly: true, maxAge: 60 * 60 * 24 * 7, path: '/' });
  return response;
}
