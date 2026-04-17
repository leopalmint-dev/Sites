import { NextRequest, NextResponse } from 'next/server';
import getDb from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Non connecté' }, { status: 401 });

  const db = getDb();
  let appointments;

  if (session.role === 'client') {
    appointments = db.prepare(`
      SELECT a.*, u.name as hairdresser_name, s.name as service_name, s.price, s.duration_min
      FROM appointments a
      JOIN hairdressers h ON a.hairdresser_id = h.id
      JOIN users u ON h.user_id = u.id
      JOIN services s ON a.service_id = s.id
      WHERE a.client_id = ?
      ORDER BY a.appointment_date DESC, a.appointment_time DESC
    `).all(session.userId);
  } else {
    const h = db.prepare('SELECT id FROM hairdressers WHERE user_id = ?').get(session.userId) as any;
    if (!h) return NextResponse.json([]);
    appointments = db.prepare(`
      SELECT a.*, u.name as client_name, u.phone as client_phone,
             s.name as service_name, s.price, s.duration_min
      FROM appointments a
      JOIN users u ON a.client_id = u.id
      JOIN services s ON a.service_id = s.id
      WHERE a.hairdresser_id = ?
      ORDER BY a.appointment_date DESC, a.appointment_time DESC
    `).all(h.id);
  }

  return NextResponse.json(appointments);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== 'client') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
  }

  const { hairdresser_id, service_id, appointment_date, appointment_time, address, city, postal_code, notes } = await req.json();

  if (!hairdresser_id || !service_id || !appointment_date || !appointment_time || !address || !city || !postal_code) {
    return NextResponse.json({ error: 'Champs manquants' }, { status: 400 });
  }

  const db = getDb();

  const conflict = db.prepare(`
    SELECT id FROM appointments
    WHERE hairdresser_id = ? AND appointment_date = ? AND appointment_time = ?
    AND status NOT IN ('cancelled')
  `).get(hairdresser_id, appointment_date, appointment_time);

  if (conflict) {
    return NextResponse.json({ error: 'Ce créneau est déjà réservé' }, { status: 409 });
  }

  const result = db.prepare(`
    INSERT INTO appointments (client_id, hairdresser_id, service_id, appointment_date, appointment_time, address, city, postal_code, notes)
    VALUES (?,?,?,?,?,?,?,?,?)
  `).run(session.userId, hairdresser_id, service_id, appointment_date, appointment_time, address, city, postal_code, notes || null);

  return NextResponse.json({ id: result.lastInsertRowid, success: true }, { status: 201 });
}
