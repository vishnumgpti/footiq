'use client';
import { useState, useEffect } from 'react';

interface Player {
  id:number; name:string; position:string; team_name:string; team_color:string;
  goals:number; assists:number; matches:number; rating:number; yellow_cards:number; red_cards:number;
}

const SORT_TABS = [['goals','⚽ Top Scorers'],['assists','👟 Assisters'],['matches','📋 Most Apps'],['rating','⭐ Best Rated']];
const MEDALS = ['🥇','🥈','🥉'];

export default function LeaderboardPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [sort, setSort] = useState('goals');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const r = await fetch(`/api/players?sort=${sort}`);
        if (r.ok) setPlayers(await r.json());
      } finally { setLoading(false); }
    };
    load();
  }, [sort]);

  const initials = (n:string) => n.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
  const sortVal = (p:Player) => sort==='goals'?p.goals:sort==='assists'?p.assists:sort==='matches'?p.matches:p.rating;
  const sortLabel = (p:Player) => { const v=sortVal(p); return { value: String(v), unit: sort==='goals'?'goals':sort==='assists'?'assists':sort==='matches'?'apps':'rating' }; };
  const maxVal = players.length ? Math.max(...players.map(p=>Number(sortVal(p)))) : 1;

  const top3 = players.slice(0,3);
  const rest = players.slice(3);

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">🏆 Leaderboard</div>
      </div>
      <div className="content">
        <div className="tab-bar" style={{marginBottom:'24px'}}>
          {SORT_TABS.map(([k,v])=>(
            <div key={k} className={`tab ${sort===k?'active':''}`} onClick={()=>setSort(k)}>{v}</div>
          ))}
        </div>

        {loading ? (
          <div style={{textAlign:'center',padding:'60px',color:'var(--text3)'}}>Loading leaderboard…</div>
        ) : players.length === 0 ? (
          <div style={{textAlign:'center',padding:'80px',color:'var(--text3)'}}>
            <div style={{fontSize:'48px',marginBottom:'16px'}}>🏆</div>
            <div>No players registered yet</div>
          </div>
        ) : (
          <>
            {/* Podium */}
            {top3.length >= 3 && (
              <div style={{display:'grid',gridTemplateColumns:'1fr 1.2fr 1fr',gap:'16px',marginBottom:'28px',alignItems:'end'}}>
                {[top3[1],top3[0],top3[2]].map((p,idx)=>{
                  const pos = [2,1,3][idx];
                  const heights = ['160px','200px','140px'];
                  const sl = sortLabel(p);
                  return (
                    <div key={p.id} style={{textAlign:'center'}}>
                      <div className="avatar-circle" style={{width:'60px',height:'60px',background:`${p.team_color||'#00D166'}22`,color:p.team_color||'var(--green)',fontSize:'20px',margin:'0 auto 10px',border:`3px solid ${pos===1?'var(--yellow)':pos===2?'#C0C0C0':'#CD7F32'}`}}>
                        {initials(p.name)}
                      </div>
                      <div style={{fontSize:'24px',marginBottom:'4px'}}>{MEDALS[pos-1]}</div>
                      <div style={{fontWeight:700,fontSize:'14px',marginBottom:'2px'}}>{p.name}</div>
                      <div style={{fontSize:'11px',color:'var(--text3)',marginBottom:'10px'}}>{p.team_name}</div>
                      <div style={{background:`${pos===1?'var(--yellow)':pos===2?'#C0C0C0':'#CD7F32'}22`,border:`1px solid ${pos===1?'var(--yellow)':pos===2?'#C0C0C0':'#CD7F32'}`,borderRadius:'12px 12px 0 0',height:heights[idx],display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
                        <div style={{fontFamily:'var(--font-display)',fontSize:'36px',fontWeight:900,color:pos===1?'var(--yellow)':pos===2?'#C0C0C0':'#CD7F32'}}>{sl.value}</div>
                        <div style={{fontSize:'11px',color:'var(--text3)'}}>{sl.unit}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Full List */}
            <div className="card">
              {players.map((p,i)=>{
                const sl = sortLabel(p);
                const pct = Math.round(Number(sortVal(p))/maxVal*100);
                return (
                  <div key={p.id} className="lb-row">
                    <div style={{fontFamily:'var(--font-display)',fontSize:'22px',fontWeight:700,width:'36px',textAlign:'center',color:i<3?['var(--yellow)','#C0C0C0','#CD7F32'][i]:'var(--text3)'}}>
                      {i<3?MEDALS[i]:i+1}
                    </div>
                    <div className="avatar-circle" style={{width:'40px',height:'40px',background:`${p.team_color||'#00D166'}22`,color:p.team_color||'var(--green)',fontSize:'14px'}}>
                      {initials(p.name)}
                    </div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontWeight:600,fontSize:'14px'}}>{p.name}</div>
                      <div style={{fontSize:'11px',color:'var(--text3)'}}>{p.team_name||'Free Agent'} · {p.position}</div>
                    </div>
                    <div style={{width:'120px'}}>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{width:`${pct}%`,background:i===0?'var(--yellow)':i<3?'var(--green)':'var(--blue)'}} />
                      </div>
                    </div>
                    <div style={{textAlign:'right',minWidth:'60px'}}>
                      <div style={{fontFamily:'var(--font-display)',fontSize:'28px',fontWeight:700,color:i===0?'var(--yellow)':'var(--green)',lineHeight:1}}>{sl.value}</div>
                      <div style={{fontSize:'10px',color:'var(--text3)'}}>{sl.unit}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
}
