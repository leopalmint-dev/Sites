import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get('city');

  const db = getDb();
  let query = `
    SELECT h.id, h.bio, h.experience_years, h.travel_radius_km, h.base_price,
           h.city, h.rating, h.rating_count, u.name, u.email, u.phone
    FROM hairdressers h
    JOIN users u ON h.user_id = u.id
  `;
  const params: string[] = [];

  if (city) {
    query += ' WHERE LOWER(h.city) LIKE ?';
    params.push(`%${city.toLowerCase()}%`);
  }

  query += ' ORDER BY h.rating DESC';

  const hairdressers = db.prepare(query).all(...params);

  const result = hairdressers.map((h: any) => ({
    ...h,
    services: db.prepare('SELECT * FROM services WHERE hairdresser_id = ?').all(h.id),
    availabilities: db.prepare('SELECT * FROM availabilities WHERE hairdresser_id = ?').all(h.id),
  }));

  return NextResponse.json(result);
}
