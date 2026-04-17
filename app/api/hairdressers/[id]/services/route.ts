import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== 'hairdresser') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const db = getDb();
  const h = db.prepare('SELECT * FROM hairdressers WHERE id = ?').get(id) as any;
  if (!h || h.user_id !== session.userId) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
  }

  const { name, duration_min, price } = await req.json();
  const result = db.prepare(
    'INSERT INTO services (hairdresser_id, name, duration_min, price) VALUES (?,?,?,?)'
  ).run(id, name, duration_min, price);

  return NextResponse.json({ id: result.lastInsertRowid, name, duration_min, price });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session || session.role !== 'hairdresser') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const db = getDb();
  const { serviceId } = await req.json();
  db.prepare('DELETE FROM services WHERE id = ? AND hairdresser_id = ?').run(serviceId, id);
  return NextResponse.json({ success: true });
}
