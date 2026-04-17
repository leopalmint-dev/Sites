import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'hairdresser.db');

let db: Database.Database;

function getDb(): Database.Database {
  if (!db) {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema(db);
  }
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('client', 'hairdresser')),
      phone TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS hairdressers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      bio TEXT,
      experience_years INTEGER DEFAULT 0,
      travel_radius_km INTEGER DEFAULT 20,
      base_price REAL DEFAULT 0,
      avatar TEXT,
      city TEXT,
      rating REAL DEFAULT 0,
      rating_count INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hairdresser_id INTEGER NOT NULL REFERENCES hairdressers(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      duration_min INTEGER NOT NULL,
      price REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS availabilities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hairdresser_id INTEGER NOT NULL REFERENCES hairdressers(id) ON DELETE CASCADE,
      day_of_week INTEGER NOT NULL CHECK(day_of_week BETWEEN 0 AND 6),
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      UNIQUE(hairdresser_id, day_of_week)
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      hairdresser_id INTEGER NOT NULL REFERENCES hairdressers(id) ON DELETE CASCADE,
      service_id INTEGER NOT NULL REFERENCES services(id),
      appointment_date TEXT NOT NULL,
      appointment_time TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','confirmed','cancelled','completed')),
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      appointment_id INTEGER UNIQUE NOT NULL REFERENCES appointments(id),
      client_id INTEGER NOT NULL REFERENCES users(id),
      hairdresser_id INTEGER NOT NULL REFERENCES hairdressers(id),
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  seedData(db);
}

function seedData(db: Database.Database) {
  const count = db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number };
  if (count.c > 0) return;

  const bcrypt = require('bcryptjs');
  const hash = (p: string) => bcrypt.hashSync(p, 10);

  const hairdressers = [
    {
      name: 'Sophie Martin', email: 'sophie@coiff.fr', city: 'Paris',
      bio: 'Coiffeuse passionnée avec 10 ans d\'expérience. Spécialisée en balayage et colorations tendance.',
      experience: 10, radius: 15, base_price: 45,
      services: [
        { name: 'Coupe femme', duration: 45, price: 45 },
        { name: 'Coupe homme', duration: 30, price: 30 },
        { name: 'Balayage', duration: 120, price: 110 },
        { name: 'Coloration complète', duration: 90, price: 80 },
        { name: 'Brushing', duration: 30, price: 35 },
      ]
    },
    {
      name: 'Lucas Bernard', email: 'lucas@coiff.fr', city: 'Lyon',
      bio: 'Coiffeur barber expert. Je me déplace chez vous pour une expérience premium.',
      experience: 7, radius: 20, base_price: 35,
      services: [
        { name: 'Coupe homme', duration: 30, price: 35 },
        { name: 'Barbe', duration: 20, price: 20 },
        { name: 'Coupe + Barbe', duration: 45, price: 50 },
        { name: 'Coupe enfant', duration: 20, price: 25 },
      ]
    },
    {
      name: 'Camille Dubois', email: 'camille@coiff.fr', city: 'Marseille',
      bio: 'Spécialiste des cheveux bouclés et des coiffures de mariée. Formée à Paris.',
      experience: 12, radius: 25, base_price: 55,
      services: [
        { name: 'Coupe femme', duration: 60, price: 55 },
        { name: 'Coupe bouclée', duration: 75, price: 65 },
        { name: 'Coiffure mariage', duration: 180, price: 200 },
        { name: 'Lissage brésilien', duration: 180, price: 160 },
        { name: 'Brushing', duration: 40, price: 40 },
      ]
    },
  ];

  const days = [1, 2, 3, 4, 5]; // Mon-Fri

  for (const h of hairdressers) {
    const userRes = db.prepare(
      'INSERT INTO users (name, email, password, role, phone) VALUES (?,?,?,?,?)'
    ).run(h.name, h.email, hash('password123'), 'hairdresser', '06 00 00 00 00');

    const hairRes = db.prepare(
      'INSERT INTO hairdressers (user_id, bio, experience_years, travel_radius_km, base_price, city, rating, rating_count) VALUES (?,?,?,?,?,?,?,?)'
    ).run(userRes.lastInsertRowid, h.bio, h.experience, h.radius, h.base_price, h.city, (4 + Math.random()).toFixed(1), Math.floor(Math.random() * 50) + 10);

    for (const svc of h.services) {
      db.prepare('INSERT INTO services (hairdresser_id, name, duration_min, price) VALUES (?,?,?,?)')
        .run(hairRes.lastInsertRowid, svc.name, svc.duration, svc.price);
    }

    for (const day of days) {
      db.prepare('INSERT INTO availabilities (hairdresser_id, day_of_week, start_time, end_time) VALUES (?,?,?,?)')
        .run(hairRes.lastInsertRowid, day, '09:00', '19:00');
    }
  }

  db.prepare('INSERT INTO users (name, email, password, role, phone) VALUES (?,?,?,?,?)')
    .run('Jean Dupont', 'client@test.fr', hash('password123'), 'client', '06 11 22 33 44');
}

export default getDb;
