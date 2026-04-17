import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'client') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const { appointment_id, rating, comment } = await req.json();
  const db = getDb();

  const appt = db.prepare('SELECT * FROM appointments WHERE id = ? AND client_id = ? AND status = ?')
    .get(appointment_id, session.userId, 'completed') as any;

  if (!appt) {
    return NextResponse.json({ error: 'Rendez-vous introuvable ou non terminé' }, { status: 400 });
  }

  const existing = db.prepare('SELECT id FROM reviews WHERE appointment_id = ?').get(appointment_id);
  if (existing) {
    return NextResponse.json({ error: 'Avis déjà soumis' }, { status: 409 });
  }

  db.prepare(
    'INSERT INTO reviews (appointment_id, client_id, hairdresser_id, rating, comment) VALUES (?,?,?,?,?)'
  ).run(appointment_id, session.userId, appt.hairdresser_id, rating, comment || null);

  const stats = db.prepare(
    'SELECT AVG(rating) as avg, COUNT(*) as cnt FROM reviews WHERE hairdresser_id = ?'
  ).get(appt.hairdresser_id) as any;

  db.prepare('UPDATE hairdressers SET rating = ?, rating_count = ? WHERE id = ?')
    .run(Number(stats.avg).toFixed(1), stats.cnt, appt.hairdresser_id);

  return NextResponse.json({ success: true }, { status: 201 });
}
