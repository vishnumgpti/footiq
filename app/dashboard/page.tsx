export const dynamic = 'force-dynamic';

import Link from 'next/link';

async function getData() {
  try {
    const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const [teamsRes, playersRes, matchesRes] = await Promise.all([
      fetch(`${base}/api/teams`, { cache: 'no-store' }),
      fetch(`${base}/api/players?sort=goals`, { cache: 'no-store' }),
      fetch(`${base}/api/matches`, { cache: 'no-store' }),
    ]);
    const teams = teamsRes.ok ? await teamsRes.json() : [];
    const players = playersRes.ok ? await playersRes.json() : [];
    const matches = matchesRes.ok ? await matchesRes.json() : [];
    return { teams, players, matches };
  } catch {
    return { teams: [], players: [], matches: [] };
  }
}

export default async function DashboardPage() {
  const { teams, players, matches } = await getData();

  const totalGoals = players.reduce((s: number, p: { goals: number }) => s + (p.goals || 0), 0);
  const topScorers = players.slice(0, 5);
  const recentMatch = matches[0];
  const tableTeams = [...teams].sort((a: { wins: number; draws: number }, b: { wins: number; draws: number }) =>
    (b.wins * 3 + b.draws) - (a.wins * 3 + a.draws)
  ).slice(0, 6);

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">⚽ Dashboard</div>
        <span className="badge badge-green">● LIVE SEASON</span>
      </div>
      <div className="content">

        {/* Stat Cards */}
        <div className="grid-4" style={{ marginBottom: '22px' }}>
          {[
            { label: 'Active Teams', value: teams.length, sub: `${teams.length} registered`, icon: '🛡️', color: 'green' },
            { label: 'Players', value: players.length, sub: 'Across all teams', icon: '👤', color: 'blue' },
            { label: 'Goals Scored', value: totalGoals, sub: 'This season', icon: '🎯', color: 'amber' },
            { label: 'Matches', value: matches.length, sub: 'Recorded', icon: '📋', color: 'red' },
          ].map((s) => (
            <div key={s.label} className={`stat-card ${s.color}`}>
              <div className="stat-label">{s.label}</div>
              <div className="stat-num">{s.value}</div>
              <div className="stat-sub">{s.sub}</div>
              <div className="stat-icon">{s.icon}</div>
            </div>
          ))}
        </div>

        <div className="grid-2">
          {/* Top Scorers */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">🏆 Top Scorers</div>
              <Link href="/leaderboard" className="btn btn-ghost btn-sm">View all</Link>
            </div>
            {topScorers.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text3)' }}>No players yet</div>
            ) : (
              topScorers.map((p: { id: number; name: string; team_name: string; position: string; goals: number; team_color: string }, i: number) => (
                <div key={p.id} className="lb-row">
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, color: i < 3 ? 'var(--yellow)' : 'var(--text3)', width: '28px', textAlign: 'center' }}>{i + 1}</div>
                  <div className="avatar-circle" style={{ width: '36px', height: '36px', background: `${p.team_color || '#00D166'}22`, color: p.team_color || 'var(--green)', fontSize: '12px' }}>
                    {p.name.split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{p.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text3)' }}>{p.team_name} · {p.position}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 700, color: 'var(--green)' }}>{p.goals}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text3)' }}>goals</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div>
            {/* Recent Match */}
            <div className="card" style={{ marginBottom: '18px' }}>
              <div className="card-header">
                <div className="card-title">📋 Recent Match</div>
                <Link href="/matches" className="btn btn-ghost btn-sm">All matches</Link>
              </div>
              {recentMatch ? (
                <div style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text3)' }}>{recentMatch.played_at?.split('T')[0]} · {recentMatch.venue}</span>
                    <span className="badge badge-gray">FT</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
                    <div style={{ textAlign: 'center', flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>{recentMatch.home_team_name}</div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '42px', fontWeight: 900, color: recentMatch.home_score > recentMatch.away_score ? 'var(--green)' : 'var(--text3)' }}>{recentMatch.home_score}</div>
                    </div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', color: 'var(--text3)' }}>—</div>
                    <div style={{ textAlign: 'center', flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>{recentMatch.away_team_name}</div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '42px', fontWeight: 900, color: recentMatch.away_score > recentMatch.home_score ? 'var(--green)' : 'var(--text3)' }}>{recentMatch.away_score}</div>
                    </div>
                  </div>
                  {recentMatch.events?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--border)' }}>
                      {recentMatch.events.slice(0, 6).map((e: { id: number; type: string; player_name: string; minute: number }) => (
                        <span key={e.id} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', background: 'var(--navy3)', color: 'var(--text2)', border: '1px solid var(--border)' }}>
                          {e.type === 'goal' ? '⚽' : e.type === 'yellow' ? '🟨' : '🟥'} {e.player_name} {e.minute}&apos;
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text3)' }}>
                  No matches recorded yet.{' '}
                  <Link href="/matches" style={{ color: 'var(--green)', textDecoration: 'none' }}>Record one →</Link>
                </div>
              )}
            </div>

            {/* League Table */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">📊 League Table</div>
                <Link href="/teams" className="btn btn-ghost btn-sm">All teams</Link>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>#</th><th>Team</th><th>W</th><th>D</th><th>L</th><th>Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {tableTeams.map((t: { id: number; name: string; wins: number; draws: number; losses: number }, i: number) => (
                    <tr key={t.id}>
                      <td style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, color: i < 3 ? 'var(--yellow)' : 'var(--text3)' }}>{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{t.name}</td>
                      <td>{t.wins}</td><td>{t.draws}</td><td>{t.losses}</td>
                      <td style={{ fontWeight: 700, color: 'var(--green)' }}>{t.wins * 3 + t.draws}</td>
                    </tr>
                  ))}
                  {tableTeams.length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text3)', padding: '30px' }}>No teams yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
