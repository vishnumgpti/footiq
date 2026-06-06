import { getDb } from '@/lib/db';
import { jsonResponse, errorResponse } from '@/lib/auth';
import { NextRequest } from 'next/server';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const sql = getDb();
    const [team] = await sql`SELECT * FROM teams WHERE id = ${id}`;
    if (!team) return errorResponse('Team not found', 404);

    const players = await sql`
      SELECT * FROM players WHERE team_id = ${id} ORDER BY goals DESC
    `;
    const recentMatches = await sql`
      SELECT m.*,
        ht.name AS home_team_name,
        at.name AS away_team_name
      FROM matches m
      JOIN teams ht ON ht.id = m.home_team_id
      JOIN teams at ON at.id = m.away_team_id
      WHERE m.home_team_id = ${id} OR m.away_team_id = ${id}
      ORDER BY m.played_at DESC LIMIT 5
    `;
    return jsonResponse({ ...team, players, recentMatches });
  } catch (err) {
    return errorResponse('Failed to fetch team: ' + String(err), 500);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { name, city, founded, color, emoji } = body;
    const sql = getDb();
    const [team] = await sql`
      UPDATE teams SET
        name = COALESCE(${name}, name),
        city = COALESCE(${city}, city),
        founded = COALESCE(${founded}, founded),
        color = COALESCE(${color}, color),
        emoji = COALESCE(${emoji}, emoji)
      WHERE id = ${id}
      RETURNING *
    `;
    if (!team) return errorResponse('Team not found', 404);
    return jsonResponse(team);
  } catch (err) {
    return errorResponse('Failed to update team: ' + String(err), 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const sql = getDb();
    await sql`DELETE FROM teams WHERE id = ${id}`;
    return jsonResponse({ deleted: true });
  } catch (err) {
    return errorResponse('Failed to delete team: ' + String(err), 500);
  }
}
