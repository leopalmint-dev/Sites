import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

  const { availabilities } = await req.json();

  const upsert = db.prepare(`
    INSERT INTO availabilities (hairdresser_id, day_of_week, start_time, end_time)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(hairdresser_id, day_of_week)
    DO UPDATE SET start_time=excluded.start_time, end_time=excluded.end_time
  `);

  const del = db.prepare('DELETE FROM availabilities WHERE hairdresser_id = ? AND day_of_week = ?');

  const tx = db.transaction(() => {
    for (const av of availabilities) {
      if (av.enabled) {
        upsert.run(id, av.day_of_week, av.start_time, av.end_time);
      } else {
        del.run(id, av.day_of_week);
      }
    }
  });
  tx();

  return NextResponse.json({ success: true });
}
