'use client';
import { useState, useEffect } from 'react';

interface Tournament {
  id:number; name:string; format:string; max_teams:number;
  status:string; prize:string; start_date:string; end_date:string; description:string;
}
interface Team { id:number; name:string; emoji:string; wins:number; draws:number; losses:number; goals_for:number; }

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [bracket, setBracket] = useState<Tournament|null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({ name:'', format:'Round Robin', max_teams:'8', prize:'', start_date:'', end_date:'', description:'' });

  const load = async () => {
    setLoading(true);
    try {
      const [tr,tmr] = await Promise.all([fetch('/api/tournaments'),fetch('/api/teams')]);
      if (tr.ok) setTournaments(await tr.json());
      if (tmr.ok) setTeams(await tmr.json());
    } finally { setLoading(false); }
  };
  useEffect(()=>{load();},[]);
  const showToast = (msg:string) => { setToast(msg); setTimeout(()=>setToast(''),3000); };

  const create = async () => {
    if (!form.name.trim()) { alert('Name required'); return; }
    setSaving(true);
    try {
      const r = await fetch('/api/tournaments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,max_teams:parseInt(form.max_teams)||8})});
      if (r.ok) { setShowModal(false); setForm({name:'',format:'Round Robin',max_teams:'8',prize:'',start_date:'',end_date:'',description:''}); await load(); showToast('🎯 Tournament created!'); }
      else { const e=await r.json(); alert(e.error||'Failed'); }
    } finally { setSaving(false); }
  };

  const statusBadge: Record<string,string> = { active:'badge-green', upcoming:'badge-blue', completed:'badge-gray' };
  const statusLabel: Record<string,string> = { active:'● Active', upcoming:'Upcoming', completed:'Completed' };

  const sortedTeams = [...teams].sort((a,b)=>(b.wins*3+b.draws)-(a.wins*3+a.draws));

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">🎯 Tournaments</div>
        <button className="btn btn-primary" onClick={()=>setShowModal(true)}>+ Create Tournament</button>
      </div>
      <div className="content">
        {loading ? (
          <div style={{textAlign:'center',padding:'60px',color:'var(--text3)'}}>Loading tournaments…</div>
        ) : tournaments.length === 0 ? (
          <div style={{textAlign:'center',padding:'80px',color:'var(--text3)'}}>
            <div style={{fontSize:'48px',marginBottom:'16px'}}>🎯</div>
            <div style={{fontSize:'16px',marginBottom:'20px'}}>No tournaments yet</div>
            <button className="btn btn-primary" onClick={()=>setShowModal(true)}>+ Create First Tournament</button>
          </div>
        ) : (
          tournaments.map(t=>(
            <div key={t.id} className="card" style={{marginBottom:'16px',overflow:'hidden'}}>
              <div style={{padding:'20px',background:'linear-gradient(135deg,var(--navy4) 0%,#1a2f1a 100%)',borderBottom:'1px solid var(--border)'}}>
                <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between'}}>
                  <div>
                    <div style={{fontSize:'11px',color:'var(--text3)',textTransform:'uppercase',letterSpacing:'1px',marginBottom:'6px'}}>{t.format}</div>
                    <div style={{fontFamily:'var(--font-display)',fontSize:'24px',fontWeight:700,marginBottom:'4px'}}>{t.name}</div>
                    <div style={{fontSize:'12px',color:'var(--text3)'}}>📅 {t.start_date||'TBD'} → {t.end_date||'TBD'}</div>
                  </div>
                  <span className={`badge ${statusBadge[t.status]||'badge-gray'}`}>{statusLabel[t.status]||t.status}</span>
                </div>
              </div>
              <div className="card-body">
                <div style={{display:'flex',alignItems:'center',gap:'20px',flexWrap:'wrap'}}>
                  <div>
                    <span style={{fontFamily:'var(--font-display)',fontSize:'28px',fontWeight:700,color:'var(--green)'}}>{t.max_teams}</span>
                    <span style={{fontSize:'11px',color:'var(--text3)',marginLeft:'4px'}}>Max Teams</span>
                  </div>
                  <div style={{height:'24px',width:'1px',background:'var(--border)'}}></div>
                  <div>
                    <span style={{fontFamily:'var(--font-display)',fontSize:'24px',fontWeight:700,color:'var(--yellow)'}}>{t.prize||'TBD'}</span>
                    <span style={{fontSize:'11px',color:'var(--text3)',marginLeft:'4px'}}>Prize</span>
                  </div>
                  {t.description && <>
                    <div style={{height:'24px',width:'1px',background:'var(--border)'}}></div>
                    <div style={{flex:1,fontSize:'13px',color:'var(--text2)'}}>{t.description}</div>
                  </>}
                  <button className="btn btn-ghost btn-sm" style={{marginLeft:'auto'}} onClick={()=>setBracket(t)}>
                    View Standings →
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',backdropFilter:'blur(4px)',padding:'20px'}} onClick={e=>{if(e.target===e.currentTarget)setShowModal(false);}}>
          <div style={{background:'var(--navy2)',border:'1px solid var(--border2)',borderRadius:'18px',width:'480px',maxWidth:'100%',maxHeight:'90vh',overflowY:'auto'}}>
            <div style={{padding:'20px 22px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,background:'var(--navy2)'}}>
              <div style={{fontFamily:'var(--font-display)',fontSize:'22px',fontWeight:700}}>Create Tournament</div>
              <button style={{background:'none',border:'none',color:'var(--text2)',cursor:'pointer',fontSize:'20px'}} onClick={()=>setShowModal(false)}>✕</button>
            </div>
            <div style={{padding:'22px'}}>
              <div className="form-group">
                <label className="form-label">Tournament Name *</label>
                <input className="form-input" placeholder="e.g. Spring Cup 2026" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} />
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px'}}>
                <div className="form-group">
                  <label className="form-label">Format</label>
                  <select className="form-input" value={form.format} onChange={e=>setForm(f=>({...f,format:e.target.value}))}>
                    <option>Round Robin</option><option>Knockout</option><option>Group + Knockout</option><option>5-a-side</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Max Teams</label>
                  <input className="form-input" type="number" value={form.max_teams} min="2" max="32" onChange={e=>setForm(f=>({...f,max_teams:e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input className="form-input" type="date" value={form.start_date} onChange={e=>setForm(f=>({...f,start_date:e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input className="form-input" type="date" value={form.end_date} onChange={e=>setForm(f=>({...f,end_date:e.target.value}))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Prize</label>
                <input className="form-input" placeholder="e.g. €500, Trophy" value={form.prize} onChange={e=>setForm(f=>({...f,prize:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input" rows={3} placeholder="Brief description…" value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} />
              </div>
            </div>
            <div style={{padding:'16px 22px',borderTop:'1px solid var(--border)',display:'flex',gap:'10px',justifyContent:'flex-end'}}>
              <button className="btn btn-ghost" onClick={()=>setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={create} disabled={saving}>{saving?'Creating…':'Create'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Standings Modal */}
      {bracket && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.7)',zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',backdropFilter:'blur(4px)',padding:'20px'}} onClick={e=>{if(e.target===e.currentTarget)setBracket(null);}}>
          <div style={{background:'var(--navy2)',border:'1px solid var(--border2)',borderRadius:'18px',width:'560px',maxWidth:'100%',maxHeight:'90vh',overflowY:'auto'}}>
            <div style={{padding:'20px 22px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
              <div style={{fontFamily:'var(--font-display)',fontSize:'22px',fontWeight:700}}>🏆 {bracket.name}</div>
              <button style={{background:'none',border:'none',color:'var(--text2)',cursor:'pointer',fontSize:'20px'}} onClick={()=>setBracket(null)}>✕</button>
            </div>
            <div style={{padding:'22px'}}>
              <div style={{fontSize:'12px',color:'var(--text3)',textTransform:'uppercase',letterSpacing:'.8px',marginBottom:'14px'}}>Current Standings</div>
              {sortedTeams.length === 0 ? (
                <div style={{textAlign:'center',padding:'30px',color:'var(--text3)'}}>No teams registered yet</div>
              ) : sortedTeams.map((team,i)=>(
                <div key={team.id} style={{display:'flex',alignItems:'center',gap:'12px',padding:'12px 14px',background:'var(--navy3)',borderRadius:'10px',marginBottom:'8px',border:i===0?'1px solid rgba(0,209,102,0.3)':'1px solid transparent'}}>
                  <div style={{fontFamily:'var(--font-display)',fontSize:'22px',fontWeight:700,color:i<3?['var(--yellow)','#C0C0C0','#CD7F32'][i]:'var(--text3)',width:'28px',textAlign:'center'}}>{i+1}</div>
                  <div style={{fontSize:'18px'}}>{team.emoji}</div>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:600}}>{team.name}</div>
                  </div>
                  {[['PTS',team.wins*3+team.draws,'var(--green)'],['W',team.wins,'var(--green)'],['D',team.draws,'var(--text2)'],['L',team.losses,'var(--red)'],['GF',team.goals_for,'var(--text)']].map(([l,v,c])=>(
                    <div key={String(l)} style={{textAlign:'center',minWidth:'32px'}}>
                      <div style={{fontFamily:'var(--font-display)',fontSize:'18px',fontWeight:700,color:String(c)}}>{v}</div>
                      <div style={{fontSize:'9px',color:'var(--text3)',textTransform:'uppercase'}}>{l}</div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {toast && <div style={{position:'fixed',bottom:'24px',right:'24px',zIndex:200,background:'var(--green-dark)',color:'#000',padding:'12px 20px',borderRadius:'10px',fontSize:'13px',fontWeight:600,boxShadow:'0 8px 24px rgba(0,0,0,0.4)'}}>{toast}</div>}
    </>
  );
}
