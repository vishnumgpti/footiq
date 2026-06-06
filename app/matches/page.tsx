'use client';
import { useState, useEffect } from 'react';

interface Team { id: number; name: string; emoji: string; }
interface MatchEvent { id: number; type: string; player_name: string; team_side: string; minute: number; }
interface Match {
  id: number; home_team_id: number; away_team_id: number;
  home_team_name: string; away_team_name: string;
  home_team_emoji: string; away_team_emoji: string;
  home_score: number; away_score: number;
  played_at: string; venue: string; status: string;
  events: MatchEvent[];
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [expanded, setExpanded] = useState<number|null>(null);
  const [form, setForm] = useState({ home_team_id:'', away_team_id:'', home_score:'0', away_score:'0', played_at: new Date().toISOString().split('T')[0], venue:'' });
  const [events, setEvents] = useState<{type:string;player_name:string;team_side:string;minute:string}[]>([]);

  const load = async () => {
    setLoading(true);
    try {
      const [mr, tr] = await Promise.all([fetch('/api/matches'), fetch('/api/teams')]);
      if (mr.ok) setMatches(await mr.json());
      if (tr.ok) setTeams(await tr.json());
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);
  const showToast = (msg:string) => { setToast(msg); setTimeout(()=>setToast(''),3000); };

  const addEvent = () => setEvents(e => [...e, {type:'goal',player_name:'',team_side:'home',minute:''}]);
  const removeEvent = (i:number) => setEvents(e => e.filter((_,idx) => idx !== i));
  const updateEvent = (i:number, k:string, v:string) => setEvents(e => e.map((ev,idx) => idx===i ? {...ev,[k]:v} : ev));

  const recordMatch = async () => {
    if (!form.home_team_id || !form.away_team_id) { alert('Select both teams'); return; }
    if (form.home_team_id === form.away_team_id) { alert('Teams must differ'); return; }
    setSaving(true);
    try {
      const r = await fetch('/api/matches', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          home_team_id: parseInt(form.home_team_id),
          away_team_id: parseInt(form.away_team_id),
          home_score: parseInt(form.home_score)||0,
          away_score: parseInt(form.away_score)||0,
          played_at: form.played_at,
          venue: form.venue,
          events: events.map(e=>({...e,minute:parseInt(e.minute)||0})).filter(e=>e.player_name||e.type),
        }),
      });
      if (r.ok) {
        setShowModal(false);
        setForm({home_team_id:'',away_team_id:'',home_score:'0',away_score:'0',played_at:new Date().toISOString().split('T')[0],venue:''});
        setEvents([]);
        await load();
        showToast('✅ Match recorded!');
      } else { const e = await r.json(); alert(e.error||'Failed'); }
    } finally { setSaving(false); }
  };

  const resultBadge = (m:Match) => {
    if (m.home_score > m.away_score) return { text:'Home Win', cls:'badge-green' };
    if (m.away_score > m.home_score) return { text:'Away Win', cls:'badge-blue' };
    return { text:'Draw', cls:'badge-gray' };
  };

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">📋 Matches</div>
        <button className="btn btn-primary" onClick={()=>setShowModal(true)}>+ Record Match</button>
      </div>
      <div className="content">
        {loading ? (
          <div style={{textAlign:'center',padding:'60px',color:'var(--text3)'}}>Loading matches…</div>
        ) : matches.length === 0 ? (
          <div style={{textAlign:'center',padding:'80px',color:'var(--text3)'}}>
            <div style={{fontSize:'48px',marginBottom:'16px'}}>📋</div>
            <div style={{fontSize:'16px',marginBottom:'20px'}}>No matches recorded yet</div>
            <button className="btn btn-primary" onClick={()=>setShowModal(true)}>+ Record First Match</button>
          </div>
        ) : (
          matches.map(m => {
            const rb = resultBadge(m);
            return (
              <div key={m.id} className="match-card">
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'14px'}}>
                  <span style={{fontSize:'11px',color:'var(--text3)'}}>📅 {m.played_at?.split('T')[0]} · 📍 {m.venue||'TBD'}</span>
                  <div style={{display:'flex',gap:'8px',alignItems:'center'}}>
                    <span className={`badge ${rb.cls}`}>{rb.text}</span>
                    <span className="badge badge-gray">FT</span>
                  </div>
                </div>
                <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'24px'}}>
                  <div style={{textAlign:'center',flex:1}}>
                    <div style={{fontSize:'22px',marginBottom:'4px'}}>{m.home_team_emoji}</div>
                    <div style={{fontSize:'14px',fontWeight:600,marginBottom:'6px'}}>{m.home_team_name}</div>
                    <div style={{fontFamily:'var(--font-display)',fontSize:'48px',fontWeight:900,lineHeight:1,color:m.home_score>m.away_score?'var(--green)':m.home_score===m.away_score?'var(--text)':'var(--text3)'}}>{m.home_score}</div>
                  </div>
                  <div style={{fontFamily:'var(--font-display)',fontSize:'28px',fontWeight:700,color:'var(--text3)',flexShrink:0}}>VS</div>
                  <div style={{textAlign:'center',flex:1}}>
                    <div style={{fontSize:'22px',marginBottom:'4px'}}>{m.away_team_emoji}</div>
                    <div style={{fontSize:'14px',fontWeight:600,marginBottom:'6px'}}>{m.away_team_name}</div>
                    <div style={{fontFamily:'var(--font-display)',fontSize:'48px',fontWeight:900,lineHeight:1,color:m.away_score>m.home_score?'var(--green)':m.home_score===m.away_score?'var(--text)':'var(--text3)'}}>{m.away_score}</div>
                  </div>
                </div>
                {m.events?.length > 0 && (
                  <div style={{marginTop:'14px',paddingTop:'14px',borderTop:'1px solid var(--border)'}}>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'8px'}}>
                      <span style={{fontSize:'11px',color:'var(--text3)',textTransform:'uppercase',letterSpacing:'1px'}}>Match Events</span>
                      <button className="btn btn-ghost btn-sm" onClick={()=>setExpanded(expanded===m.id?null:m.id)}>{expanded===m.id?'Hide':'Show all'}</button>
                    </div>
                    <div style={{display:'flex',flexWrap:'wrap',gap:'6px'}}>
                      {(expanded===m.id ? m.events : m.events.slice(0,6)).map(e=>(
                        <span key={e.id} style={{display:'flex',alignItems:'center',gap:'5px',padding:'4px 10px',borderRadius:'20px',fontSize:'11px',background:'var(--navy3)',color:'var(--text2)',border:'1px solid var(--border)'}}>
                          {e.type==='goal'?'⚽':e.type==='yellow'?'🟨':e.type==='red'?'🟥':e.type==='assist'?'👟':'🔄'} {e.player_name} {e.minute}&apos;
                          <span style={{fontSize:'10px',color:'var(--text3)'}}>{e.team_side==='home'?'(H)':'(A)'}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Record Match Modal */}
      {showModal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',backdropFilter:'blur(4px)',padding:'20px'}} onClick={e=>{if(e.target===e.currentTarget)setShowModal(false);}}>
          <div style={{background:'var(--navy2)',border:'1px solid var(--border2)',borderRadius:'18px',width:'520px',maxWidth:'100%',maxHeight:'90vh',overflowY:'auto'}}>
            <div style={{padding:'20px 22px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,background:'var(--navy2)'}}>
              <div style={{fontFamily:'var(--font-display)',fontSize:'22px',fontWeight:700}}>Record Match</div>
              <button style={{background:'none',border:'none',color:'var(--text2)',cursor:'pointer',fontSize:'20px'}} onClick={()=>setShowModal(false)}>✕</button>
            </div>
            <div style={{padding:'22px'}}>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px',marginBottom:'14px'}}>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input className="form-input" type="date" value={form.played_at} onChange={e=>setForm(f=>({...f,played_at:e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Venue</label>
                  <input className="form-input" placeholder="Ground name" value={form.venue} onChange={e=>setForm(f=>({...f,venue:e.target.value}))} />
                </div>
              </div>
              <div style={{background:'var(--navy3)',borderRadius:'14px',padding:'16px',marginBottom:'14px'}}>
                <div style={{display:'grid',gridTemplateColumns:'1fr auto 1fr',gap:'12px',alignItems:'end'}}>
                  <div className="form-group" style={{marginBottom:0}}>
                    <label className="form-label">🏠 Home Team *</label>
                    <select className="form-input" value={form.home_team_id} onChange={e=>setForm(f=>({...f,home_team_id:e.target.value}))}>
                      <option value="">Select team…</option>
                      {teams.map(t=><option key={t.id} value={t.id}>{t.emoji} {t.name}</option>)}
                    </select>
                  </div>
                  <div style={{textAlign:'center'}}>
                    <div style={{display:'grid',gridTemplateColumns:'1fr auto 1fr',gap:'8px',alignItems:'center'}}>
                      <input className="form-input" type="number" min="0" value={form.home_score} onChange={e=>setForm(f=>({...f,home_score:e.target.value}))} style={{textAlign:'center',fontFamily:'var(--font-display)',fontSize:'24px',fontWeight:700,padding:'8px 4px'}} />
                      <span style={{color:'var(--text3)',fontSize:'18px',fontWeight:700}}>—</span>
                      <input className="form-input" type="number" min="0" value={form.away_score} onChange={e=>setForm(f=>({...f,away_score:e.target.value}))} style={{textAlign:'center',fontFamily:'var(--font-display)',fontSize:'24px',fontWeight:700,padding:'8px 4px'}} />
                    </div>
                  </div>
                  <div className="form-group" style={{marginBottom:0}}>
                    <label className="form-label">✈️ Away Team *</label>
                    <select className="form-input" value={form.away_team_id} onChange={e=>setForm(f=>({...f,away_team_id:e.target.value}))}>
                      <option value="">Select team…</option>
                      {teams.map(t=><option key={t.id} value={t.id}>{t.emoji} {t.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Events */}
              <div style={{marginBottom:'14px'}}>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'10px'}}>
                  <div style={{fontSize:'12px',color:'var(--text2)',textTransform:'uppercase',letterSpacing:'.8px'}}>Match Events (optional)</div>
                  <button className="btn btn-ghost btn-sm" onClick={addEvent}>+ Add Event</button>
                </div>
                {events.map((ev,i)=>(
                  <div key={i} style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr auto',gap:'8px',marginBottom:'8px',alignItems:'center'}}>
                    <select className="form-input" value={ev.type} onChange={e=>updateEvent(i,'type',e.target.value)}>
                      <option value="goal">⚽ Goal</option>
                      <option value="assist">👟 Assist</option>
                      <option value="yellow">🟨 Yellow</option>
                      <option value="red">🟥 Red</option>
                    </select>
                    <input className="form-input" placeholder="Player name" value={ev.player_name} onChange={e=>updateEvent(i,'player_name',e.target.value)} />
                    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'6px'}}>
                      <select className="form-input" value={ev.team_side} onChange={e=>updateEvent(i,'team_side',e.target.value)}>
                        <option value="home">Home</option><option value="away">Away</option>
                      </select>
                      <input className="form-input" type="number" placeholder="Min" value={ev.minute} min="1" max="120" onChange={e=>updateEvent(i,'minute',e.target.value)} />
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={()=>removeEvent(i)}>✕</button>
                  </div>
                ))}
              </div>
            </div>
            <div style={{padding:'16px 22px',borderTop:'1px solid var(--border)',display:'flex',gap:'10px',justifyContent:'flex-end'}}>
              <button className="btn btn-ghost" onClick={()=>setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={recordMatch} disabled={saving}>{saving?'Saving…':'Record Match'}</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div style={{position:'fixed',bottom:'24px',right:'24px',zIndex:200,background:'var(--green-dark)',color:'#000',padding:'12px 20px',borderRadius:'10px',fontSize:'13px',fontWeight:600,boxShadow:'0 8px 24px rgba(0,0,0,0.4)'}}>{toast}</div>}
    </>
  );
}
