import { getDb } from '@/lib/db';
import { jsonResponse, errorResponse } from '@/lib/auth';
import { NextRequest } from 'next/server';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const sql = getDb();
    const [player] = await sql`
      SELECT p.*, t.name AS team_name, t.color AS team_color
      FROM players p
      LEFT JOIN teams t ON t.id = p.team_id
      WHERE p.id = ${id}
    `;
    if (!player) return errorResponse('Player not found', 404);
    return jsonResponse(player);
  } catch (err) {
    return errorResponse('Failed to fetch player: ' + String(err), 500);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { goals, assists, matches, rating, yellow_cards, red_cards, team_id } = body;
    const sql = getDb();
    const [player] = await sql`
      UPDATE players SET
        goals        = COALESCE(${goals ?? null}, goals),
        assists      = COALESCE(${assists ?? null}, assists),
        matches      = COALESCE(${matches ?? null}, matches),
        rating       = COALESCE(${rating ?? null}, rating),
        yellow_cards = COALESCE(${yellow_cards ?? null}, yellow_cards),
        red_cards    = COALESCE(${red_cards ?? null}, red_cards),
        team_id      = COALESCE(${team_id ?? null}, team_id)
      WHERE id = ${id}
      RETURNING *
    `;
    if (!player) return errorResponse('Player not found', 404);
    return jsonResponse(player);
  } catch (err) {
    return errorResponse('Failed to update player: ' + String(err), 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const sql = getDb();
    await sql`DELETE FROM players WHERE id = ${id}`;
    return jsonResponse({ deleted: true });
  } catch (err) {
    return errorResponse('Failed to delete player: ' + String(err), 500);
  }
}
