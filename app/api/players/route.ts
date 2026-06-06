import { getDb } from '@/lib/db';
import { jsonResponse, errorResponse } from '@/lib/auth';
import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const position = searchParams.get('position');
    const teamId = searchParams.get('team_id');
    const sortBy = searchParams.get('sort') || 'goals';

    const sql = getDb();
    const validSort = ['goals', 'assists', 'matches', 'rating'].includes(sortBy) ? sortBy : 'goals';

    let players;
    if (position && position !== 'all') {
      players = await sql`
        SELECT p.*, t.name AS team_name, t.color AS team_color
        FROM players p
        LEFT JOIN teams t ON t.id = p.team_id
        WHERE UPPER(p.position) = UPPER(${position})
        ORDER BY ${sql(validSort)} DESC
      `;
    } else if (teamId) {
      players = await sql`
        SELECT p.*, t.name AS team_name, t.color AS team_color
        FROM players p
        LEFT JOIN teams t ON t.id = p.team_id
        WHERE p.team_id = ${teamId}
        ORDER BY ${sql(validSort)} DESC
      `;
    } else {
      players = await sql`
        SELECT p.*, t.name AS team_name, t.color AS team_color
        FROM players p
        LEFT JOIN teams t ON t.id = p.team_id
        ORDER BY ${sql(validSort)} DESC
      `;
    }
    return jsonResponse(players);
  } catch (err) {
    return errorResponse('Failed to fetch players: ' + String(err), 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, position, team_id, shirt_number, preferred_foot } = body;

    if (!name?.trim()) return errorResponse('Player name is required');
    if (!position) return errorResponse('Position is required');

    const sql = getDb();
    const [player] = await sql`
      INSERT INTO players (name, position, team_id, shirt_number, preferred_foot)
      VALUES (${name.trim()}, ${position}, ${team_id || null}, ${shirt_number || null}, ${preferred_foot || 'Right'})
      RETURNING *
    `;
    return jsonResponse(player, 201);
  } catch (err) {
    return errorResponse('Failed to register player: ' + String(err), 500);
  }
}
