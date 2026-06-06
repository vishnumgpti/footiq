import { getDb } from '@/lib/db';
import { jsonResponse, errorResponse } from '@/lib/auth';
import { NextRequest } from 'next/server';

export async function GET() {
  try {
    const sql = getDb();
    const matches = await sql`
      SELECT
        m.*,
        ht.name  AS home_team_name,
        ht.emoji AS home_team_emoji,
        ht.color AS home_team_color,
        at.name  AS away_team_name,
        at.emoji AS away_team_emoji,
        at.color AS away_team_color
      FROM matches m
      JOIN teams ht ON ht.id = m.home_team_id
      JOIN teams at ON at.id = m.away_team_id
      ORDER BY m.played_at DESC, m.created_at DESC
    `;

    // Attach events to each match
    const matchIds = matches.map((m: { id: number }) => m.id);
    let events: { match_id: number }[] = [];
    if (matchIds.length > 0) {
      events = await sql`
        SELECT * FROM match_events
        WHERE match_id = ANY(${matchIds})
        ORDER BY minute ASC
      `;
    }

    const result = matches.map((m: { id: number }) => ({
      ...m,
      events: events.filter((e) => e.match_id === m.id),
    }));

    return jsonResponse(result);
  } catch (err) {
    return errorResponse('Failed to fetch matches: ' + String(err), 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { home_team_id, away_team_id, home_score, away_score, played_at, venue, events } = body;

    if (!home_team_id || !away_team_id) return errorResponse('Both teams are required');
    if (home_team_id === away_team_id) return errorResponse('Home and away teams must differ');

    const hs = home_score ?? 0;
    const as2 = away_score ?? 0;
    const sql = getDb();

    const [match] = await sql`
      INSERT INTO matches (home_team_id, away_team_id, home_score, away_score, played_at, venue, status)
      VALUES (${home_team_id}, ${away_team_id}, ${hs}, ${as2},
              ${played_at || new Date().toISOString().split('T')[0]},
              ${venue || 'TBD'}, 'completed')
      RETURNING *
    `;

    // Insert events if provided
    if (events?.length) {
      for (const ev of events) {
        await sql`
          INSERT INTO match_events (match_id, type, player_name, team_side, minute)
          VALUES (${match.id}, ${ev.type}, ${ev.player_name || ''}, ${ev.team_side}, ${ev.minute || 0})
        `;
      }
    }

    // Update team records
    if (hs > as2) {
      await sql`UPDATE teams SET wins = wins + 1, goals_for = goals_for + ${hs}, goals_against = goals_against + ${as2} WHERE id = ${home_team_id}`;
      await sql`UPDATE teams SET losses = losses + 1, goals_for = goals_for + ${as2}, goals_against = goals_against + ${hs} WHERE id = ${away_team_id}`;
    } else if (hs < as2) {
      await sql`UPDATE teams SET losses = losses + 1, goals_for = goals_for + ${hs}, goals_against = goals_against + ${as2} WHERE id = ${home_team_id}`;
      await sql`UPDATE teams SET wins = wins + 1, goals_for = goals_for + ${as2}, goals_against = goals_against + ${hs} WHERE id = ${away_team_id}`;
    } else {
      await sql`UPDATE teams SET draws = draws + 1, goals_for = goals_for + ${hs}, goals_against = goals_against + ${as2} WHERE id = ${home_team_id}`;
      await sql`UPDATE teams SET draws = draws + 1, goals_for = goals_for + ${as2}, goals_against = goals_against + ${hs} WHERE id = ${away_team_id}`;
    }

    return jsonResponse(match, 201);
  } catch (err) {
    return errorResponse('Failed to record match: ' + String(err), 500);
  }
}
