import { getDb } from '@/lib/db';
import { jsonResponse, errorResponse } from '@/lib/auth';
import { NextRequest } from 'next/server';

export async function GET() {
  try {
    const sql = getDb();
    const teams = await sql`
      SELECT t.*,
        COUNT(p.id)::int AS player_count
      FROM teams t
      LEFT JOIN players p ON p.team_id = t.id
      GROUP BY t.id
      ORDER BY (t.wins * 3 + t.draws) DESC, t.goals_for DESC
    `;
    return jsonResponse(teams);
  } catch (err) {
    return errorResponse('Failed to fetch teams: ' + String(err), 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, city, founded, color, emoji } = body;

    if (!name?.trim()) return errorResponse('Team name is required');

    const sql = getDb();
    const [team] = await sql`
      INSERT INTO teams (name, city, founded, color, emoji)
      VALUES (${name.trim()}, ${city || 'Unknown'}, ${founded || 2024}, ${color || '#00D166'}, ${emoji || '⚽'})
      RETURNING *
    `;
    return jsonResponse(team, 201);
  } catch (err) {
    if (String(err).includes('unique')) return errorResponse('A team with this name already exists');
    return errorResponse('Failed to create team: ' + String(err), 500);
  }
}
