'use client';
import { useState, useEffect } from 'react';

interface Team { id: number; name: string; color: string; }
interface Player {
  id: number; name: string; position: string; team_id: number;
  team_name: string; team_color: string; goals: number; assists: number;
  matches: number; rating: number; yellow_cards: number; red_cards: number; shirt_number?: number;
}

const POS_TABS = ['all','FW','MF','DF','GK'];
const SORT_OPTS = [['goals','Goals'],['assists','Assists'],['matches','Apps'],['rating','Rating']];
const posBadge: Record<string,string> = { FW:'badge-red', MF:'badge-blue', DF:'badge-amber', GK:'badge-gray' };

export default function PlayersPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [tab, setTab] = useState('all');
  const [sort, setSort] = useState('goals');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [profile, setProfile] = useState<Player|null>(null);
  const [logModal, setLogModal] = useState<Player|null>(null);
  const [form, setForm] = useState({ name:'', position:'FW', team_id:'', shirt_number:'', preferred_foot:'Right' });
  const [logForm, setLogForm] = useState({ goals:'1', assists:'0' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [pr, tr] = await Promise.all([
        fetch(`/api/players?sort=${sort}`),
        fetch('/api/teams'),
      ]);
      if (pr.ok) setPlayers(await pr.json());
      if (tr.ok) setTeams(await tr.json());
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [sort]);

  const showToast = (msg: string) => { setToast(msg); setTimeout(()=>setToast(''),3000); };

  const filtered = tab === 'all' ? players : players.filter(p => p.position === tab);

  const initials = (n: string) => n.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);

  const createPlayer = async () => {
    if (!form.name.trim()) { alert('Name required'); return; }
    setSaving(true);
    try {
      const r = await fetch('/api/players', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ ...form, team_id: form.team_id ? parseInt(form.team_id) : null, shirt_number: form.shirt_number ? parseInt(form.shirt_number) : null }),
      });
      if (r.ok) { setShowModal(false); setForm({name:'',position:'FW',team_id:'',shirt_number:'',preferred_foot:'Right'}); await load(); showToast('✅ Player registered!'); }
      else { const e = await r.json(); alert(e.error||'Failed'); }
    } finally { setSaving(false); }
  };

  const logStats = async () => {
    if (!logModal) return;
    setSaving(true);
    try {
      const r = await fetch(`/api/players/${logModal.id}`, {
        method:'PUT', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ goals: logModal.goals + parseInt(logForm.goals||'0'), assists: logModal.assists + parseInt(logForm.assists||'0') }),
      });
      if (r.ok) { setLogModal(null); setProfile(null); await load(); showToast('✅ Stats updated!'); }
    } finally { setSaving(false); }
  };

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">👤 Players</div>
        <button className="btn btn-primary" onClick={()=>setShowModal(true)}>+ Register Player</button>
      </div>
      <div className="content">
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'20px', flexWrap:'wrap', gap:'12px' }}>
          <div className="tab-bar">
            {POS_TABS.map(t => <div key={t} className={`tab ${tab===t?'active':''}`} onClick={()=>setTab(t)}>{t==='all'?'All Players':t}</div>)}
          </div>
          <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
            <span style={{ fontSize:'12px', color:'var(--text3)' }}>Sort by:</span>
            {SORT_OPTS.map(([k,v]) => (
              <button key={k} className={`btn btn-sm ${sort===k?'btn-primary':'btn-ghost'}`} onClick={()=>setSort(k)}>{v}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign:'center', padding:'60px', color:'var(--text3)' }}>Loading players…</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:'80px', color:'var(--text3)' }}>
            <div style={{ fontSize:'48px', marginBottom:'16px' }}>👤</div>
            <div style={{ fontSize:'16px', marginBottom:'20px' }}>No players yet</div>
            <button className="btn btn-primary" onClick={()=>setShowModal(true)}>+ Register First Player</button>
          </div>
        ) : (
          <div className="card">
            <table>
              <thead>
                <tr><th>#</th><th>Player</th><th>Pos</th><th>Team</th><th>Goals</th><th>Assists</th><th>Apps</th><th>Rating</th><th>Cards</th></tr>
              </thead>
              <tbody>
                {filtered.map((p,i) => (
                  <tr key={p.id} onClick={()=>setProfile(p)}>
                    <td style={{ fontFamily:'var(--font-display)', fontSize:'18px', fontWeight:700, color:i<3?'var(--yellow)':'var(--text3)' }}>{i+1}</td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                        <div className="avatar-circle" style={{ width:'32px', height:'32px', background:`${p.team_color||'#00D166'}22`, color:p.team_color||'var(--green)', fontSize:'12px' }}>{initials(p.name)}</div>
                        <span style={{ fontWeight:600 }}>{p.name}</span>
                      </div>
                    </td>
                    <td><span className={`badge ${posBadge[p.position]||'badge-gray'}`}>{p.position}</span></td>
                    <td style={{ color:'var(--text2)', fontSize:'12px' }}>{p.team_name||'—'}</td>
                    <td><strong style={{ color:'var(--green)', fontFamily:'var(--font-display)', fontSize:'18px' }}>{p.goals}</strong></td>
                    <td>{p.assists}</td>
                    <td>{p.matches}</td>
                    <td style={{ color:'var(--yellow)' }}>⭐ {p.rating}</td>
                    <td>
                      {p.yellow_cards > 0 && <span style={{ background:'#FFD70022', color:'#FFD700', padding:'2px 7px', borderRadius:'4px', fontSize:'12px', marginRight:'4px' }}>🟨{p.yellow_cards}</span>}
                      {p.red_cards > 0 && <span style={{ background:'#FF456022', color:'#FF4560', padding:'2px 7px', borderRadius:'4px', fontSize:'12px' }}>🟥{p.red_cards}</span>}
                      {!p.yellow_cards && !p.red_cards && <span style={{ color:'var(--text3)' }}>—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Register Modal */}
      {showModal && (
        <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',backdropFilter:'blur(4px)',padding:'20px' }} onClick={e=>{if(e.target===e.currentTarget)setShowModal(false);}}>
          <div style={{ background:'var(--navy2)',border:'1px solid var(--border2)',borderRadius:'18px',width:'480px',maxWidth:'100%' }}>
            <div style={{ padding:'20px 22px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between' }}>
              <div style={{ fontFamily:'var(--font-display)',fontSize:'22px',fontWeight:700 }}>Register Player</div>
              <button style={{ background:'none',border:'none',color:'var(--text2)',cursor:'pointer',fontSize:'20px' }} onClick={()=>setShowModal(false)}>✕</button>
            </div>
            <div style={{ padding:'22px' }}>
              <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px' }}>
                <div className="form-group" style={{ gridColumn:'1/-1' }}>
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" placeholder="Player full name" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Position *</label>
                  <select className="form-input" value={form.position} onChange={e=>setForm(f=>({...f,position:e.target.value}))}>
                    <option value="FW">Forward (FW)</option>
                    <option value="MF">Midfielder (MF)</option>
                    <option value="DF">Defender (DF)</option>
                    <option value="GK">Goalkeeper (GK)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Team</label>
                  <select className="form-input" value={form.team_id} onChange={e=>setForm(f=>({...f,team_id:e.target.value}))}>
                    <option value="">— No team —</option>
                    {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Shirt Number</label>
                  <input className="form-input" type="number" placeholder="7" min="1" max="99" value={form.shirt_number} onChange={e=>setForm(f=>({...f,shirt_number:e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Preferred Foot</label>
                  <select className="form-input" value={form.preferred_foot} onChange={e=>setForm(f=>({...f,preferred_foot:e.target.value}))}>
                    <option>Right</option><option>Left</option><option>Both</option>
                  </select>
                </div>
              </div>
            </div>
            <div style={{ padding:'16px 22px',borderTop:'1px solid var(--border)',display:'flex',gap:'10px',justifyContent:'flex-end' }}>
              <button className="btn btn-ghost" onClick={()=>setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={createPlayer} disabled={saving}>{saving?'Saving…':'Register'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Modal */}
      {profile && (
        <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',backdropFilter:'blur(4px)',padding:'20px' }} onClick={e=>{if(e.target===e.currentTarget)setProfile(null);}}>
          <div style={{ background:'var(--navy2)',border:'1px solid var(--border2)',borderRadius:'18px',width:'520px',maxWidth:'100%' }}>
            <div style={{ background:`linear-gradient(135deg,${profile.team_color||'#00D166'}22,transparent)`,borderBottom:'1px solid var(--border)',borderRadius:'18px 18px 0 0',padding:'24px',display:'flex',alignItems:'center',gap:'20px' }}>
              <div className="avatar-circle" style={{ width:'72px',height:'72px',background:`${profile.team_color||'#00D166'}22`,color:profile.team_color||'var(--green)',fontSize:'26px',border:`3px solid ${profile.team_color||'var(--green)'}` }}>{initials(profile.name)}</div>
              <div>
                <div style={{ fontSize:'11px',fontWeight:700,letterSpacing:'1px',textTransform:'uppercase',color:profile.team_color||'var(--green)',marginBottom:'4px' }}>{profile.position}</div>
                <div style={{ fontFamily:'var(--font-display)',fontSize:'28px',fontWeight:700,lineHeight:1,marginBottom:'6px' }}>{profile.name}</div>
                <div style={{ fontSize:'12px',color:'var(--text2)' }}>🛡️ {profile.team_name||'Free Agent'}</div>
              </div>
              <div style={{ marginLeft:'auto',textAlign:'center' }}>
                <div style={{ fontFamily:'var(--font-display)',fontSize:'34px',fontWeight:700,color:'var(--yellow)' }}>⭐{profile.rating}</div>
                <div style={{ fontSize:'10px',color:'var(--text3)' }}>Rating</div>
              </div>
              <button style={{ position:'absolute',top:'16px',right:'16px',background:'none',border:'none',color:'var(--text2)',cursor:'pointer',fontSize:'20px' }} onClick={()=>setProfile(null)}>✕</button>
            </div>
            <div style={{ padding:'22px' }}>
              <div style={{ display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px',marginBottom:'20px' }}>
                {[['Goals',profile.goals,'var(--green)'],['Assists',profile.assists,'var(--blue)'],['Apps',profile.matches,'var(--text)'],['Cards',`${profile.yellow_cards}Y/${profile.red_cards}R`,'var(--yellow)']].map(([l,v,c])=>(
                  <div key={String(l)} style={{ background:'var(--navy3)',borderRadius:'10px',padding:'12px',textAlign:'center' }}>
                    <div style={{ fontFamily:'var(--font-display)',fontSize:'24px',fontWeight:700,color:String(c) }}>{v}</div>
                    <div style={{ fontSize:'10px',color:'var(--text3)',textTransform:'uppercase',letterSpacing:'.8px' }}>{l}</div>
                  </div>
                ))}
              </div>
              {[['Goals',profile.goals,25],['Assists',profile.assists,20],['Appearances',profile.matches,25],['Rating',Math.round(profile.rating*10),100]].map(([l,v,max])=>(
                <div key={String(l)} style={{ display:'flex',alignItems:'center',gap:'12px',marginBottom:'10px' }}>
                  <div style={{ fontSize:'12px',color:'var(--text2)',width:'90px',flexShrink:0 }}>{l}</div>
                  <div className="progress-bar" style={{ flex:1 }}><div className="progress-fill" style={{ width:`${Math.min(100,Math.round(Number(v)/Number(max)*100))}%` }} /></div>
                  <div style={{ fontSize:'12px',fontWeight:600,width:'28px',textAlign:'right' }}>{String(l)==='Rating'?profile.rating:v}</div>
                </div>
              ))}
            </div>
            <div style={{ padding:'16px 22px',borderTop:'1px solid var(--border)',display:'flex',gap:'10px',justifyContent:'flex-end' }}>
              <button className="btn btn-ghost" onClick={()=>setProfile(null)}>Close</button>
              <button className="btn btn-primary" onClick={()=>{setProfile(null);setLogModal(profile);setLogForm({goals:'1',assists:'0'});}}>+ Log Stats</button>
            </div>
          </div>
        </div>
      )}

      {/* Log Stats Modal */}
      {logModal && (
        <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',backdropFilter:'blur(4px)',padding:'20px' }} onClick={e=>{if(e.target===e.currentTarget)setLogModal(null);}}>
          <div style={{ background:'var(--navy2)',border:'1px solid var(--border2)',borderRadius:'18px',width:'380px',maxWidth:'100%' }}>
            <div style={{ padding:'20px 22px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between' }}>
              <div style={{ fontFamily:'var(--font-display)',fontSize:'20px',fontWeight:700 }}>Log Stats — {logModal.name}</div>
              <button style={{ background:'none',border:'none',color:'var(--text2)',cursor:'pointer',fontSize:'20px' }} onClick={()=>setLogModal(null)}>✕</button>
            </div>
            <div style={{ padding:'22px' }}>
              <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px' }}>
                <div className="form-group">
                  <label className="form-label">Goals to add</label>
                  <input className="form-input" type="number" value={logForm.goals} min="0" onChange={e=>setLogForm(f=>({...f,goals:e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Assists to add</label>
                  <input className="form-input" type="number" value={logForm.assists} min="0" onChange={e=>setLogForm(f=>({...f,assists:e.target.value}))} />
                </div>
              </div>
            </div>
            <div style={{ padding:'16px 22px',borderTop:'1px solid var(--border)',display:'flex',gap:'10px',justifyContent:'flex-end' }}>
              <button className="btn btn-ghost" onClick={()=>setLogModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={logStats} disabled={saving}>{saving?'Saving…':'Save Stats'}</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div style={{ position:'fixed',bottom:'24px',right:'24px',zIndex:200,background:'var(--green-dark)',color:'#000',padding:'12px 20px',borderRadius:'10px',fontSize:'13px',fontWeight:600,boxShadow:'0 8px 24px rgba(0,0,0,0.4)' }}>{toast}</div>}
    </>
  );
}
