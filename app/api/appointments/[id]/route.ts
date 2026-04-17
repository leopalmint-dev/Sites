import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non connecté' }, { status: 401 });

  const { status } = await req.json();
  const db = getDb();

  const appt = db.prepare('SELECT * FROM appointments WHERE id = ?').get(id) as any;
  if (!appt) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });

  if (session.role === 'client' && appt.client_id !== session.userId) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
  }

  if (session.role === 'hairdresser') {
    const h = db.prepare('SELECT id FROM hairdressers WHERE user_id = ?').get(session.userId) as any;
    if (!h || appt.hairdresser_id !== h.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 403 });
    }
  }

  db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, id);
  return NextResponse.json({ success: true });
}
