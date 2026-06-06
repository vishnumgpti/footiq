import { neon } from '@neondatabase/serverless';

// Returns a SQL query function connected to your Neon database
export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not set');
  }
  return neon(databaseUrl);
}

// Initialize all tables (run once via /api/init or on first deploy)
export async function initDb() {
  const sql = getDb();

  await sql`
    CREATE TABLE IF NOT EXISTS teams (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE,
      city VARCHAR(100) DEFAULT 'Unknown',
      founded INTEGER DEFAULT 2024,
      color VARCHAR(20) DEFAULT '#00D166',
      emoji VARCHAR(10) DEFAULT '⚽',
      wins INTEGER DEFAULT 0,
      draws INTEGER DEFAULT 0,
      losses INTEGER DEFAULT 0,
      goals_for INTEGER DEFAULT 0,
      goals_against INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS players (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      position VARCHAR(5) NOT NULL DEFAULT 'MF',
      team_id INTEGER REFERENCES teams(id) ON DELETE SET NULL,
      goals INTEGER DEFAULT 0,
      assists INTEGER DEFAULT 0,
      matches INTEGER DEFAULT 0,
      rating DECIMAL(3,1) DEFAULT 7.0,
      yellow_cards INTEGER DEFAULT 0,
      red_cards INTEGER DEFAULT 0,
      shirt_number INTEGER,
      preferred_foot VARCHAR(10) DEFAULT 'Right',
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS matches (
      id SERIAL PRIMARY KEY,
      home_team_id INTEGER REFERENCES teams(id),
      away_team_id INTEGER REFERENCES teams(id),
      home_score INTEGER DEFAULT 0,
      away_score INTEGER DEFAULT 0,
      played_at DATE DEFAULT CURRENT_DATE,
      venue VARCHAR(100) DEFAULT 'TBD',
      status VARCHAR(20) DEFAULT 'completed',
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS match_events (
      id SERIAL PRIMARY KEY,
      match_id INTEGER REFERENCES matches(id) ON DELETE CASCADE,
      type VARCHAR(20) NOT NULL,
      player_name VARCHAR(100),
      team_side VARCHAR(10),
      minute INTEGER DEFAULT 0
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tournaments (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      format VARCHAR(50) DEFAULT 'Round Robin',
      max_teams INTEGER DEFAULT 8,
      status VARCHAR(20) DEFAULT 'upcoming',
      prize VARCHAR(50) DEFAULT 'TBD',
      start_date DATE,
      end_date DATE,
      description TEXT DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      name VARCHAR(100) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) DEFAULT 'manager',
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;

  return { ok: true };
}
