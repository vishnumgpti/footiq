'use client';
import { useState, useEffect } from 'react';

interface Team {
  id: number; name: string; city: string; founded: number;
  color: string; emoji: string; wins: number; draws: number;
  losses: number; goals_for: number; goals_against: number; player_count: number;
}

const COLORS = ['#FF4560','#3B8BFF','#00D166','#FFD700','#FF8C42','#8B9BBB','#9B59B6','#E74C3C'];
const EMOJIS = ['🦅','⚡','🌿','⚙️','🦜','🐯','🦁','🌊','🔥','⭐'];

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [detail, setDetail] = useState<Team | null>(null);
  const [form, setForm] = useState({ name: '', city: '', founded: '2024', color: COLORS[0], emoji: EMOJIS[0] });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/teams');
      if (r.ok) setTeams(await r.json());
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const createTeam = async () => {
    if (!form.name.trim()) { alert('Team name required'); return; }
    setSaving(true);
    try {
      const r = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, founded: parseInt(form.founded) }),
      });
      if (r.ok) {
        setShowModal(false);
        setForm({ name: '', city: '', founded: '2024', color: COLORS[0], emoji: EMOJIS[0] });
        await load();
        showToast('✅ Team created!');
      } else {
        const e = await r.json(); alert(e.error || 'Failed');
      }
    } finally { setSaving(false); }
  };

  const pts = (t: Team) => t.wins * 3 + t.draws;

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">🛡️ Teams</div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Team</button>
      </div>
      <div className="content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text3)' }}>Loading teams…</div>
        ) : teams.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text3)' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛡️</div>
            <div style={{ fontSize: '16px', marginBottom: '20px' }}>No teams yet. Create the first one!</div>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Create Team</button>
          </div>
        ) : (
          <>
            {/* League Table */}
            <div className="card" style={{ marginBottom: '24px' }}>
              <div className="card-header"><div className="card-title">📊 League Standings</div></div>
              <table>
                <thead><tr><th>#</th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>Pts</th></tr></thead>
                <tbody>
                  {[...teams].sort((a,b) => pts(b)-pts(a)).map((t, i) => (
                    <tr key={t.id} onClick={() => setDetail(t)}>
                      <td style={{ fontFamily:'var(--font-display)', fontSize:'18px', fontWeight:700, color: i<3?'var(--yellow)':'var(--text3)' }}>{i+1}</td>
                      <td><span style={{ display:'flex', alignItems:'center', gap:'8px' }}><span style={{ fontSize:'18px' }}>{t.emoji}</span><strong>{t.name}</strong></span></td>
                      <td>{t.wins+t.draws+t.losses}</td>
                      <td style={{ color:'var(--green)' }}>{t.wins}</td>
                      <td>{t.draws}</td>
                      <td style={{ color:'var(--red)' }}>{t.losses}</td>
                      <td>{t.goals_for}</td>
                      <td>{t.goals_against}</td>
                      <td style={{ color: (t.goals_for-t.goals_against)>=0?'var(--green)':'var(--red)' }}>{t.goals_for-t.goals_against>0?'+':''}{t.goals_for-t.goals_against}</td>
                      <td style={{ fontWeight:700, color:'var(--green)', fontFamily:'var(--font-display)', fontSize:'18px' }}>{pts(t)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Team Cards Grid */}
            <div className="grid-3">
              {teams.map(t => (
                <div key={t.id} className="team-card" onClick={() => setDetail(t)}>
                  <div style={{ width:'48px', height:'48px', borderRadius:'12px', background:`${t.color}22`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'24px', marginBottom:'12px' }}>{t.emoji}</div>
                  <div style={{ fontFamily:'var(--font-display)', fontSize:'20px', fontWeight:700, marginBottom:'4px' }}>{t.name}</div>
                  <div style={{ fontSize:'12px', color:'var(--text3)', marginBottom:'14px' }}>{t.city} · Founded {t.founded}</div>
                  <div style={{ display:'flex', gap:'16px' }}>
                    {[['W',t.wins,'var(--green)'],['D',t.draws,'var(--text2)'],['L',t.losses,'var(--red)'],['GF',t.goals_for,'var(--text)'],['Sq',t.player_count,'var(--blue)']].map(([l,v,c])=>(
                      <div key={String(l)} style={{ textAlign:'center' }}>
                        <div style={{ fontFamily:'var(--font-display)', fontSize:'22px', fontWeight:700, color:String(c) }}>{v}</div>
                        <div style={{ fontSize:'10px', color:'var(--text3)', textTransform:'uppercase', letterSpacing:'.8px' }}>{l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:100, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(4px)', padding:'20px' }} onClick={e => { if(e.target===e.currentTarget) setShowModal(false); }}>
          <div style={{ background:'var(--navy2)', border:'1px solid var(--border2)', borderRadius:'18px', width:'480px', maxWidth:'100%', maxHeight:'90vh', overflowY:'auto' }}>
            <div style={{ padding:'20px 22px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ fontFamily:'var(--font-display)', fontSize:'22px', fontWeight:700 }}>Create New Team</div>
              <button style={{ background:'none', border:'none', color:'var(--text2)', cursor:'pointer', fontSize:'20px' }} onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div style={{ padding:'22px' }}>
              <div className="form-group">
                <label className="form-label">Team Name *</label>
                <input className="form-input" placeholder="e.g. Red Eagles FC" value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} />
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input className="form-input" placeholder="City" value={form.city} onChange={e => setForm(f=>({...f,city:e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Founded Year</label>
                  <input className="form-input" type="number" placeholder="2024" value={form.founded} onChange={e => setForm(f=>({...f,founded:e.target.value}))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Team Color</label>
                <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
                  {COLORS.map(c => (
                    <div key={c} onClick={() => setForm(f=>({...f,color:c}))} style={{ width:'32px', height:'32px', borderRadius:'50%', background:c, cursor:'pointer', border:`3px solid ${form.color===c?'#fff':'transparent'}`, transition:'all .15s' }} />
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Team Emoji</label>
                <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                  {EMOJIS.map(e => (
                    <div key={e} onClick={() => setForm(f=>({...f,emoji:e}))} style={{ fontSize:'24px', cursor:'pointer', padding:'6px', borderRadius:'8px', border:`2px solid ${form.emoji===e?'var(--green)':'transparent'}`, transition:'all .15s' }}>{e}</div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ padding:'16px 22px', borderTop:'1px solid var(--border)', display:'flex', gap:'10px', justifyContent:'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={createTeam} disabled={saving}>{saving ? 'Creating…' : 'Create Team'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detail && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:100, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(4px)', padding:'20px' }} onClick={e => { if(e.target===e.currentTarget) setDetail(null); }}>
          <div style={{ background:'var(--navy2)', border:'1px solid var(--border2)', borderRadius:'18px', width:'480px', maxWidth:'100%' }}>
            <div style={{ padding:'24px', background:`linear-gradient(135deg,${detail.color}22,transparent)`, borderBottom:'1px solid var(--border)', borderRadius:'18px 18px 0 0' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'16px' }}>
                <div style={{ fontSize:'40px' }}>{detail.emoji}</div>
                <div>
                  <div style={{ fontFamily:'var(--font-display)', fontSize:'26px', fontWeight:700 }}>{detail.name}</div>
                  <div style={{ fontSize:'13px', color:'var(--text3)' }}>{detail.city} · Founded {detail.founded}</div>
                </div>
                <button style={{ marginLeft:'auto', background:'none', border:'none', color:'var(--text2)', cursor:'pointer', fontSize:'20px' }} onClick={() => setDetail(null)}>✕</button>
              </div>
            </div>
            <div style={{ padding:'22px' }}>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'10px' }}>
                {[['Points',pts(detail),'var(--green)'],['Wins',detail.wins,'var(--green)'],['Draws',detail.draws,'var(--text2)'],['Losses',detail.losses,'var(--red)']].map(([l,v,c])=>(
                  <div key={String(l)} style={{ background:'var(--navy3)', borderRadius:'10px', padding:'12px', textAlign:'center' }}>
                    <div style={{ fontFamily:'var(--font-display)', fontSize:'28px', fontWeight:700, color:String(c) }}>{v}</div>
                    <div style={{ fontSize:'10px', color:'var(--text3)', textTransform:'uppercase', letterSpacing:'.8px' }}>{l}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop:'16px', display:'flex', gap:'16px', fontSize:'13px', color:'var(--text2)' }}>
                <span>⚽ Goals For: <strong style={{ color:'var(--text)' }}>{detail.goals_for}</strong></span>
                <span>🛡 Goals Against: <strong style={{ color:'var(--text)' }}>{detail.goals_against}</strong></span>
                <span>👤 Squad: <strong style={{ color:'var(--text)' }}>{detail.player_count}</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div style={{ position:'fixed', bottom:'24px', right:'24px', zIndex:200, background:'var(--green-dark)', color:'#000', padding:'12px 20px', borderRadius:'10px', fontSize:'13px', fontWeight:600, boxShadow:'0 8px 24px rgba(0,0,0,0.4)' }}>{toast}</div>}
    </>
  );
}
