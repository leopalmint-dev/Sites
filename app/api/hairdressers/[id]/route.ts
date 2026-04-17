import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = getDb();

  const h = db.prepare(`
    SELECT h.id, h.bio, h.experience_years, h.travel_radius_km, h.base_price,
           h.city, h.rating, h.rating_count, u.name, u.email, u.phone
    FROM hairdressers h
    JOIN users u ON h.user_id = u.id
    WHERE h.id = ?
  `).get(id) as any;

  if (!h) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });

  const services = db.prepare('SELECT * FROM services WHERE hairdresser_id = ?').all(id);
  const availabilities = db.prepare('SELECT * FROM availabilities WHERE hairdresser_id = ?').all(id);
  const reviews = db.prepare(`
    SELECT r.rating, r.comment, r.created_at, u.name as client_name
    FROM reviews r JOIN users u ON r.client_id = u.id
    WHERE r.hairdresser_id = ?
    ORDER BY r.created_at DESC LIMIT 10
  `).all(id);

  return NextResponse.json({ ...h, services, availabilities, reviews });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

  const body = await req.json();
  const { bio, experience_years, travel_radius_km, base_price, city } = body;

  db.prepare(`
    UPDATE hairdressers SET bio=?, experience_years=?, travel_radius_km=?, base_price=?, city=?
    WHERE id=?
  `).run(bio, experience_years, travel_radius_km, base_price, city, id);

  return NextResponse.json({ success: true });
}
