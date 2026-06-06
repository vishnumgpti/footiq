import { getDb } from '@/lib/db';
import { jsonResponse, errorResponse } from '@/lib/auth';
import { NextRequest } from 'next/server';

export async function GET() {
  try {
    const sql = getDb();
    const tournaments = await sql`
      SELECT * FROM tournaments ORDER BY created_at DESC
    `;
    return jsonResponse(tournaments);
  } catch (err) {
    return errorResponse('Failed to fetch tournaments: ' + String(err), 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, format, max_teams, prize, start_date, end_date, description } = body;

    if (!name?.trim()) return errorResponse('Tournament name is required');

    const sql = getDb();
    const [tournament] = await sql`
      INSERT INTO tournaments (name, format, max_teams, prize, start_date, end_date, description, status)
      VALUES (
        ${name.trim()},
        ${format || 'Round Robin'},
        ${max_teams || 8},
        ${prize || 'TBD'},
        ${start_date || null},
        ${end_date || null},
        ${description || ''},
        'upcoming'
      )
      RETURNING *
    `;
    return jsonResponse(tournament, 201);
  } catch (err) {
    return errorResponse('Failed to create tournament: ' + String(err), 500);
  }
}
